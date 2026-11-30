//! PiRC-46: Pi Eternal Treasury (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Treasury that never runs out: auto-invests across Pi Staking, RWA (PiRC-4),
//! Energy Grid (PiRC-38), and Space Economy (PiRC-23), auto-compounds profits,
//! funds UBI (PiRC-24) strictly from realized profit (auto-scales down if
//! profit < demand so balance NEVER goes negative), and publishes daily on-chain reports.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct StrategyAllocation {
    pub strategy: Symbol, // STAKING, RWA, ENERGY, SPACE
    pub principal_pi: i128,
    pub compounded_profit_pi: i128,
    pub last_updated: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct TreasuryReport {
    pub total_principal_pi: i128,
    pub available_profit_pi: i128,
    pub total_ubi_funded_pi: i128,
    pub strategies_count: u32,
    pub timestamp: u64,
}

#[contracttype]
pub enum EternalKey {
    Governor,
    PrincipalPool,
    ProfitPool,
    TotalUbiFunded,
    Allocation(Symbol),
    StrategyList,
}

#[contract]
pub struct EternalTreasuryContract;

#[contractimpl]
impl EternalTreasuryContract {
    /// Initialize the Eternal Treasury with a DAO/Guardian governor and base endowment.
    pub fn initialize(env: Env, governor: Address, initial_endowment_pi: i128) {
        governor.require_auth();
        assert!(
            !env.storage().instance().has(&EternalKey::Governor),
            "already initialized"
        );
        assert!(initial_endowment_pi >= 0, "endowment cannot be negative");
        env.storage().instance().set(&EternalKey::Governor, &governor);
        env.storage()
            .instance()
            .set(&EternalKey::PrincipalPool, &initial_endowment_pi);
        env.storage().instance().set(&EternalKey::ProfitPool, &0i128);
        env.storage()
            .instance()
            .set(&EternalKey::TotalUbiFunded, &0i128);
    }

    /// Invest Eternal Treasury capital into productive strategies:
    /// STAKING, RWA (PiRC-4), ENERGY (PiRC-38), or SPACE (PiRC-23).
    pub fn invest_treasury(
        env: Env,
        governor: Address,
        amount_pi: i128,
        strategy: Symbol,
    ) -> StrategyAllocation {
        governor.require_auth();
        let stored_gov: Address = env
            .storage()
            .instance()
            .get(&EternalKey::Governor)
            .expect("not initialized");
        assert!(governor == stored_gov, "only governor may allocate");
        assert!(amount_pi > 0, "investment amount must be positive");
        assert!(Self::is_valid_strategy(&env, &strategy), "unsupported strategy");

        let principal_pool: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::PrincipalPool)
            .unwrap_or(0);
        assert!(
            principal_pool >= amount_pi,
            "insufficient principal reserve"
        );

        let mut alloc: StrategyAllocation = env
            .storage()
            .persistent()
            .get(&EternalKey::Allocation(strategy.clone()))
            .unwrap_or(StrategyAllocation {
                strategy: strategy.clone(),
                principal_pi: 0,
                compounded_profit_pi: 0,
                last_updated: env.ledger().timestamp(),
            });

        alloc.principal_pi += amount_pi;
        alloc.last_updated = env.ledger().timestamp();

        env.storage()
            .instance()
            .set(&EternalKey::PrincipalPool, &(principal_pool - amount_pi));
        env.storage()
            .persistent()
            .set(&EternalKey::Allocation(strategy.clone()), &alloc);

        let mut list: Vec<Symbol> = env
            .storage()
            .instance()
            .get(&EternalKey::StrategyList)
            .unwrap_or(Vec::new(&env));
        if !list.contains(&strategy) {
            list.push_back(strategy.clone());
            env.storage().instance().set(&EternalKey::StrategyList, &list);
        }

        env.events()
            .publish((symbol_short!("etr_inv"), strategy), amount_pi);
        alloc
    }

    /// Record and auto-compound realized yield profit from a productive strategy.
    pub fn compound_profit(
        env: Env,
        governor: Address,
        strategy: Symbol,
        profit_pi: i128,
    ) -> i128 {
        governor.require_auth();
        assert!(profit_pi > 0, "profit must be positive");

        let mut alloc: StrategyAllocation = env
            .storage()
            .persistent()
            .get(&EternalKey::Allocation(strategy.clone()))
            .expect("strategy allocation not found");
        alloc.compounded_profit_pi += profit_pi;
        alloc.last_updated = env.ledger().timestamp();
        env.storage()
            .persistent()
            .set(&EternalKey::Allocation(strategy.clone()), &alloc);

        let profit_pool: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::ProfitPool)
            .unwrap_or(0);
        let next_profit = profit_pool + profit_pi;
        env.storage()
            .instance()
            .set(&EternalKey::ProfitPool, &next_profit);

        env.events()
            .publish((symbol_short!("etr_prf"), strategy), profit_pi);
        next_profit
    }

    /// Fund PiRC-24 UBI strictly from compounded profit. If profit < requested UBI need,
    /// automatically scales down distribution to available profit so Treasury NEVER goes negative.
    pub fn fund_ubi_from_treasury(
        env: Env,
        governor: Address,
        requested_ubi_pi: i128,
    ) -> i128 {
        governor.require_auth();
        assert!(requested_ubi_pi > 0, "requested UBI must be positive");

        let available_profit: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::ProfitPool)
            .unwrap_or(0);

        // Zero-deficit invariant: reduce disbursement temporarily if profit < need
        let actual_payout = if available_profit <= 0 {
            0
        } else if available_profit < requested_ubi_pi {
            available_profit
        } else {
            requested_ubi_pi
        };

        env.storage()
            .instance()
            .set(&EternalKey::ProfitPool, &(available_profit - actual_payout));

        let funded_total: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::TotalUbiFunded)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&EternalKey::TotalUbiFunded, &(funded_total + actual_payout));

        env.events()
            .publish((symbol_short!("etr_ubi"),), (requested_ubi_pi, actual_payout));
        actual_payout
    }

    pub fn get_treasury_balance(env: Env) -> i128 {
        let principal: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::PrincipalPool)
            .unwrap_or(0);
        let profit: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::ProfitPool)
            .unwrap_or(0);
        principal + profit
    }

    /// Public daily on-chain transparency report for Eternal Treasury solvency.
    pub fn get_treasury_report(env: Env) -> TreasuryReport {
        let total_principal_pi: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::PrincipalPool)
            .unwrap_or(0);
        let available_profit_pi: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::ProfitPool)
            .unwrap_or(0);
        let total_ubi_funded_pi: i128 = env
            .storage()
            .instance()
            .get(&EternalKey::TotalUbiFunded)
            .unwrap_or(0);
        let list: Vec<Symbol> = env
            .storage()
            .instance()
            .get(&EternalKey::StrategyList)
            .unwrap_or(Vec::new(&env));

        TreasuryReport {
            total_principal_pi,
            available_profit_pi,
            total_ubi_funded_pi,
            strategies_count: list.len(),
            timestamp: env.ledger().timestamp(),
        }
    }

    fn is_valid_strategy(env: &Env, strategy: &Symbol) -> bool {
        *strategy == Symbol::new(env, "STAKING")
            || *strategy == Symbol::new(env, "RWA")
            || *strategy == Symbol::new(env, "ENERGY")
            || *strategy == Symbol::new(env, "SPACE")
    }
}
