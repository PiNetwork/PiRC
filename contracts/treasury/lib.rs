//! PiRC-13: Autonomous Treasury Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Rules:
//! - Buyback only if Treasury > 1,000,000 Pi and 24h price drop > 10%
//! - Profit distribution only if profit > 0 and DAO voted YES
//! - Rebalance max 10% per day
//! - Limits: max 5% per tx, max 20% per week without DAO vote
//! - Full on-chain audit log + 1-click Founder/DAO emergency freeze

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

const MIN_BUYBACK_TREASURY_PI: i128 = 1_000_000;
const BUYBACK_DROP_THRESHOLD_PCT: u32 = 10;
const MAX_REBALANCE_DAILY_PCT: u32 = 10;
const MAX_SINGLE_TX_PCT: i128 = 5;
const MAX_WEEKLY_PCT: i128 = 20;
const SECONDS_PER_DAY: u64 = 86_400;
const SECONDS_PER_WEEK: u64 = 7 * 86_400;

#[contracttype]
#[derive(Clone)]
pub struct TreasuryAudit {
    pub action: Symbol,
    pub amount_pi: i128,
    pub reason: String,
    pub agent_id: String,
    pub vote_result: Symbol,
    pub timestamp: u64,
}

#[contracttype]
pub enum TreasuryKey {
    Authority,
    Balance,
    Frozen,
    WeekStart,
    WeeklySpent,
    LastRebalanceDay,
    AuditLog,
}

#[contract]
pub struct AutonomousTreasuryContract;

#[contractimpl]
impl AutonomousTreasuryContract {
    /// Initialize treasury governance authority and initial Pi balance.
    pub fn initialize(env: Env, authority: Address, initial_balance_pi: i128) {
        authority.require_auth();
        assert!(initial_balance_pi >= 0, "balance cannot be negative");
        let now = env.ledger().timestamp();
        env.storage().instance().set(&TreasuryKey::Authority, &authority);
        env.storage().instance().set(&TreasuryKey::Balance, &initial_balance_pi);
        env.storage().instance().set(&TreasuryKey::Frozen, &false);
        env.storage().instance().set(&TreasuryKey::WeekStart, &now);
        env.storage().instance().set(&TreasuryKey::WeeklySpent, &0i128);
    }

    /// Return current autonomous treasury Pi balance.
    pub fn get_balance(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&TreasuryKey::Balance)
            .unwrap_or(0)
    }

    /// Auto-buyback: requires Treasury > 1M Pi, 24h price drop > 10%, and tx/weekly caps.
    pub fn auto_buyback(
        env: Env,
        agent_id: String,
        amount_pi: i128,
        price_drop_24h_pct: u32,
        reason: String,
        vote_result: Symbol,
    ) -> i128 {
        Self::assert_not_frozen(&env);
        let balance = Self::get_balance(env.clone());
        assert!(balance > MIN_BUYBACK_TREASURY_PI, "treasury must exceed 1M Pi");
        assert!(price_drop_24h_pct > BUYBACK_DROP_THRESHOLD_PCT, "24h drop must exceed 10%");
        Self::enforce_caps_and_debit(&env, balance, amount_pi, false);

        Self::record_audit(
            &env,
            symbol_short!("tr_buy"),
            amount_pi,
            reason,
            agent_id,
            vote_result,
        );
        Self::get_balance(env)
    }

    /// Auto-distribute profit: requires profit > 0 and DAO vote YES.
    pub fn auto_distribute_profit(
        env: Env,
        agent_id: String,
        profit_pi: i128,
        dao_voted_yes: bool,
        reason: String,
        vote_result: Symbol,
    ) -> i128 {
        Self::assert_not_frozen(&env);
        assert!(profit_pi > 0, "profit must be positive");
        assert!(dao_voted_yes, "DAO vote YES required for distribution");

        let balance = Self::get_balance(env.clone());
        Self::enforce_caps_and_debit(&env, balance, profit_pi, dao_voted_yes);

        Self::record_audit(
            &env,
            symbol_short!("tr_div"),
            profit_pi,
            reason,
            agent_id,
            vote_result,
        );
        Self::get_balance(env)
    }

    /// Auto-rebalance portfolio allocation: max 10% per day.
    pub fn auto_rebalance(
        env: Env,
        agent_id: String,
        rebalance_pct: u32,
        reason: String,
        vote_result: Symbol,
    ) -> i128 {
        Self::assert_not_frozen(&env);
        assert!(
            rebalance_pct > 0 && rebalance_pct <= MAX_REBALANCE_DAILY_PCT,
            "rebalance limited to max 10% per day"
        );

        let now = env.ledger().timestamp();
        let last_day: u64 = env
            .storage()
            .instance()
            .get(&TreasuryKey::LastRebalanceDay)
            .unwrap_or(0);
        assert!(
            now >= last_day + SECONDS_PER_DAY || last_day == 0,
            "daily rebalance window already used"
        );

        let balance = Self::get_balance(env.clone());
        let rebalanced_amount = (balance * (rebalance_pct as i128)) / 100;
        env.storage()
            .instance()
            .set(&TreasuryKey::LastRebalanceDay, &now);

        Self::record_audit(
            &env,
            symbol_short!("tr_reb"),
            rebalanced_amount,
            reason,
            agent_id,
            vote_result,
        );
        rebalanced_amount
    }

    /// 1-click Founder / DAO emergency freeze halting all autonomous treasury actions.
    pub fn emergency_freeze(env: Env, caller: Address, frozen: bool) {
        caller.require_auth();
        let authority: Address = env
            .storage()
            .instance()
            .get(&TreasuryKey::Authority)
            .expect("authority not set");
        assert!(caller == authority, "only Founder or DAO authority may freeze");

        env.storage().instance().set(&TreasuryKey::Frozen, &frozen);
        env.events().publish((symbol_short!("tr_frz"),), (caller, frozen));
    }

    pub fn get_audit_log(env: Env) -> Vec<TreasuryAudit> {
        env.storage()
            .persistent()
            .get(&TreasuryKey::AuditLog)
            .unwrap_or(Vec::new(&env))
    }

    fn assert_not_frozen(env: &Env) {
        let frozen: bool = env
            .storage()
            .instance()
            .get(&TreasuryKey::Frozen)
            .unwrap_or(false);
        assert!(!frozen, "treasury frozen by emergency override");
    }

    fn enforce_caps_and_debit(env: &Env, balance: i128, amount_pi: i128, dao_override: bool) {
        assert!(amount_pi > 0 && balance >= amount_pi, "invalid treasury debit amount");
        assert!(
            amount_pi * 100 <= balance * MAX_SINGLE_TX_PCT,
            "exceeds 5% single transaction limit"
        );

        let now = env.ledger().timestamp();
        let week_start: u64 = env.storage().instance().get(&TreasuryKey::WeekStart).unwrap_or(now);
        let mut weekly_spent: i128 = if now - week_start >= SECONDS_PER_WEEK {
            env.storage().instance().set(&TreasuryKey::WeekStart, &now);
            0
        } else {
            env.storage().instance().get(&TreasuryKey::WeeklySpent).unwrap_or(0)
        };

        if !dao_override {
            assert!(
                (weekly_spent + amount_pi) * 100 <= balance * MAX_WEEKLY_PCT,
                "exceeds 20% weekly cap without DAO vote"
            );
        }

        weekly_spent += amount_pi;
        env.storage().instance().set(&TreasuryKey::WeeklySpent, &weekly_spent);
        env.storage()
            .instance()
            .set(&TreasuryKey::Balance, &(balance - amount_pi));
    }

    fn record_audit(
        env: &Env,
        action: Symbol,
        amount_pi: i128,
        reason: String,
        agent_id: String,
        vote_result: Symbol,
    ) {
        let mut logs: Vec<TreasuryAudit> = env
            .storage()
            .persistent()
            .get(&TreasuryKey::AuditLog)
            .unwrap_or(Vec::new(env));
        logs.push_back(TreasuryAudit {
            action: action.clone(),
            amount_pi,
            reason,
            agent_id,
            vote_result,
            timestamp: env.ledger().timestamp(),
        });
        env.storage().persistent().set(&TreasuryKey::AuditLog, &logs);
        env.events().publish((action,), amount_pi);
    }
}
