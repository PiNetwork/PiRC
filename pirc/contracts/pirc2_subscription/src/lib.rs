#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Vec};

#[contracttype]
#[derive(Clone)]
pub struct Subscription {
    pub subscriber: Address,
    pub merchant: Address,
    pub amount_pi: i128,
    pub interval_secs: u64,
    pub next_charge_ts: u64,
    pub active: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct AuditEntry {
    pub sub_id: u64,
    pub timestamp: u64,
    pub amount_pi: i128,
    pub action: u32, // 1=CREATED, 2=CHARGED, 3=CANCELLED
}

#[contracttype]
pub enum SubKey {
    NextId,
    Sub(u64),
    Audit(u64),
}

#[contract]
pub struct PiRC2Subscription;

#[contractimpl]
impl PiRC2Subscription {
    pub fn create_subscription(
        env: Env,
        subscriber: Address,
        merchant: Address,
        amount_pi: i128,
        interval_secs: u64,
    ) -> u64 {
        subscriber.require_auth();
        assert!(amount_pi > 0 && interval_secs >= 60, "invalid params");
        let id: u64 = env.storage().instance().get(&SubKey::NextId).unwrap_or(1);
        let now = env.ledger().timestamp();
        let sub = Subscription {
            subscriber,
            merchant,
            amount_pi,
            interval_secs,
            next_charge_ts: now + interval_secs,
            active: true,
        };
        env.storage().persistent().set(&SubKey::Sub(id), &sub);
        env.storage().instance().set(&SubKey::NextId, &(id + 1));

        let mut logs: Vec<AuditEntry> = Vec::new(&env);
        logs.push_back(AuditEntry { sub_id: id, timestamp: now, amount_pi, action: 1 });
        env.storage().persistent().set(&SubKey::Audit(id), &logs);
        id
    }

    pub fn execute_charge(env: Env, sub_id: u64) -> bool {
        let mut sub: Subscription = env.storage().persistent().get(&SubKey::Sub(sub_id)).unwrap();
        let now = env.ledger().timestamp();
        if !sub.active || now < sub.next_charge_ts {
            return false;
        }
        sub.next_charge_ts = now + sub.interval_secs;
        env.storage().persistent().set(&SubKey::Sub(sub_id), &sub);
        let mut logs: Vec<AuditEntry> = env.storage().persistent().get(&SubKey::Audit(sub_id)).unwrap_or(Vec::new(&env));
        logs.push_back(AuditEntry { sub_id, timestamp: now, amount_pi: sub.amount_pi, action: 2 });
        env.storage().persistent().set(&SubKey::Audit(sub_id), &logs);
        true
    }

    pub fn cancel_subscription(env: Env, subscriber: Address, sub_id: u64) {
        subscriber.require_auth();
        let mut sub: Subscription = env.storage().persistent().get(&SubKey::Sub(sub_id)).unwrap();
        assert!(sub.subscriber == subscriber, "unauthorized");
        sub.active = false;
        env.storage().persistent().set(&SubKey::Sub(sub_id), &sub);
        let mut logs: Vec<AuditEntry> = env.storage().persistent().get(&SubKey::Audit(sub_id)).unwrap_or(Vec::new(&env));
        logs.push_back(AuditEntry { sub_id, timestamp: env.ledger().timestamp(), amount_pi: 0, action: 3 });
        env.storage().persistent().set(&SubKey::Audit(sub_id), &logs);
    }
}
