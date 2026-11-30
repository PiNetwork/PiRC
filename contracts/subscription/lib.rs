//! PiRC-2: Subscription Smart Contract (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Recurring payment contract supporting 7, 30, 90, and 365-day intervals,
//! automatic execution on due dates, 3x retry on insufficient balance,
//! auto-cancellation after 3 failed retries, and cancel-anytime guarantees.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env};

const SECONDS_PER_DAY: u64 = 86_400;
const MAX_RETRIES: u32 = 3;

#[contracttype]
#[derive(Clone)]
pub struct Subscription {
    pub id: u64,
    pub payer: Address,
    pub payee: Address,
    pub amount: i128,
    pub interval_days: u32,
    pub next_due_ts: u64,
    pub end_date: u64,
    pub retry_count: u32,
    pub active: bool,
}

#[contracttype]
pub enum DataKey {
    NextId,
    Sub(u64),
    Balance(Address),
}

#[contract]
pub struct SubscriptionContract;

#[contractimpl]
impl SubscriptionContract {
    /// Helper to seed or inspect payer balance in Soroban storage for reference execution.
    pub fn deposit(env: Env, account: Address, amount: i128) {
        account.require_auth();
        assert!(amount > 0, "amount must be positive");
        let current: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::Balance(account.clone()))
            .unwrap_or(0);
        env.storage()
            .persistent()
            .set(&DataKey::Balance(account), &(current + amount));
    }

    /// Create a recurring subscription for 7, 30, 90, or 365 days.
    pub fn create_subscription(
        env: Env,
        payer: Address,
        payee: Address,
        amount: i128,
        interval_days: u32,
        end_date: u64,
    ) -> u64 {
        payer.require_auth();
        assert!(amount > 0, "amount must be positive");
        assert!(
            interval_days == 7 || interval_days == 30 || interval_days == 90 || interval_days == 365,
            "interval_days must be 7, 30, 90, or 365"
        );

        let now = env.ledger().timestamp();
        assert!(end_date > now, "end_date must be in the future");

        let id: u64 = env.storage().instance().get(&DataKey::NextId).unwrap_or(1);
        let sub = Subscription {
            id,
            payer: payer.clone(),
            payee: payee.clone(),
            amount,
            interval_days,
            next_due_ts: now + (interval_days as u64) * SECONDS_PER_DAY,
            end_date,
            retry_count: 0,
            active: true,
        };

        env.storage().persistent().set(&DataKey::Sub(id), &sub);
        env.storage().instance().set(&DataKey::NextId, &(id + 1));
        env.events().publish((symbol_short!("sub_new"), id), (payer, payee, amount));
        id
    }

    /// Cancel an active subscription immediately. Callable by payer or payee.
    pub fn cancel_subscription(env: Env, caller: Address, id: u64) {
        caller.require_auth();
        let mut sub: Subscription = env
            .storage()
            .persistent()
            .get(&DataKey::Sub(id))
            .expect("subscription not found");
        assert!(
            caller == sub.payer || caller == sub.payee,
            "only payer or payee may cancel"
        );
        sub.active = false;
        env.storage().persistent().set(&DataKey::Sub(id), &sub);
        env.events().publish((symbol_short!("sub_cncl"), id), caller);
    }

    /// Execute due recurring payment; retries up to 3x on insufficient balance before auto-canceling.
    pub fn execute_payment(env: Env, id: u64) -> bool {
        let mut sub: Subscription = env
            .storage()
            .persistent()
            .get(&DataKey::Sub(id))
            .expect("subscription not found");
        let now = env.ledger().timestamp();

        if !sub.active || now > sub.end_date || now < sub.next_due_ts {
            return false;
        }

        let payer_bal: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::Balance(sub.payer.clone()))
            .unwrap_or(0);

        if payer_bal < sub.amount {
            sub.retry_count += 1;
            if sub.retry_count >= MAX_RETRIES {
                // Retry limit reached: auto-cancel and emit notification event
                sub.active = false;
                env.storage().persistent().set(&DataKey::Sub(id), &sub);
                env.events()
                    .publish((symbol_short!("sub_auto"), id), sub.retry_count);
            } else {
                env.storage().persistent().set(&DataKey::Sub(id), &sub);
                env.events()
                    .publish((symbol_short!("sub_rtry"), id), sub.retry_count);
            }
            return false;
        }

        // Debit payer, credit payee, advance next due date
        let payee_bal: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::Balance(sub.payee.clone()))
            .unwrap_or(0);
        env.storage()
            .persistent()
            .set(&DataKey::Balance(sub.payer.clone()), &(payer_bal - sub.amount));
        env.storage()
            .persistent()
            .set(&DataKey::Balance(sub.payee.clone()), &(payee_bal + sub.amount));

        sub.retry_count = 0;
        sub.next_due_ts = now + (sub.interval_days as u64) * SECONDS_PER_DAY;
        env.storage().persistent().set(&DataKey::Sub(id), &sub);

        env.events()
            .publish((symbol_short!("sub_paid"), id), sub.amount);
        true
    }
}
