#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env};

#[contracttype]
#[derive(Clone)]
pub struct LoanRecord {
    pub borrower: Address,
    pub amount_pi: i128,
    pub approved: bool,
}

#[contracttype]
pub enum BankKey {
    Loan(Address),
    MainnetTriggered,
}

#[contract]
pub struct PiRC7AutonomousBank;

#[contractimpl]
impl PiRC7AutonomousBank {
    pub fn auto_approve_loan(env: Env, borrower: Address, amount_pi: i128, pi_score: u32, risk_ok: bool) -> bool {
        borrower.require_auth();
        let approved = pi_score >= 650 && risk_ok && amount_pi > 0;
        let rec = LoanRecord { borrower: borrower.clone(), amount_pi, approved };
        env.storage().persistent().set(&BankKey::Loan(borrower), &rec);
        approved
    }

    pub fn auto_pay_staking(_env: Env, principal: i128, apy_bps: u32) -> i128 {
        (principal * (apy_bps as i128)) / 10_000 / 365
    }

    pub fn trigger_mainnet_action(env: Env, quorum_met: bool) -> bool {
        if quorum_met {
            env.storage().instance().set(&BankKey::MainnetTriggered, &true);
        }
        quorum_met
    }
}
