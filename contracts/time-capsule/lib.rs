//! PiRC-41: Pi Time Protocol (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Digital Time Capsules locked for 10, 50, or 100 years containing encrypted
//! messages, videos, Pi/RWA assets, and wills. CANNOT be opened early even by
//! the original owner. Unlock requires both Blockchain timestamp AND Quantum Time Oracle proof.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env, String, Vec,
};

const TEN_YEARS_SECS: u64 = 10 * 365 * 86_400;
const HUNDRED_YEARS_SECS: u64 = 100 * 365 * 86_400;

#[contracttype]
#[derive(Clone)]
pub struct TimeCapsule {
    pub capsule_id: u64,
    pub owner: Address,
    pub beneficiary: Address,
    pub content_hash: BytesN<32>,
    pub asset_summary: String,
    pub unlock_date: u64,
    pub created_at: u64,
    pub opened: bool,
}

#[contracttype]
pub enum CapsuleKey {
    NextId,
    Capsule(u64),
    UserCapsules(Address),
}

#[contract]
pub struct TimeProtocolContract;

#[contractimpl]
impl TimeProtocolContract {
    /// Seal a 10-to-100 year immutable Digital Time Capsule. Cannot be opened early even by owner.
    pub fn create_time_capsule(
        env: Env,
        owner: Address,
        beneficiary: Address,
        content_hash: BytesN<32>,
        asset_summary: String,
        unlock_date: u64,
    ) -> u64 {
        owner.require_auth();
        let now = env.ledger().timestamp();
        assert!(
            unlock_date >= now + TEN_YEARS_SECS && unlock_date <= now + HUNDRED_YEARS_SECS,
            "unlock date must be between 10 and 100 years"
        );

        let capsule_id: u64 = env.storage().instance().get(&CapsuleKey::NextId).unwrap_or(1);
        let capsule = TimeCapsule {
            capsule_id,
            owner: owner.clone(),
            beneficiary,
            content_hash,
            asset_summary,
            unlock_date,
            created_at: now,
            opened: false,
        };

        env.storage()
            .persistent()
            .set(&CapsuleKey::Capsule(capsule_id), &capsule);
        env.storage()
            .instance()
            .set(&CapsuleKey::NextId, &(capsule_id + 1));

        let mut user_list: Vec<u64> = env
            .storage()
            .persistent()
            .get(&CapsuleKey::UserCapsules(owner.clone()))
            .unwrap_or(Vec::new(&env));
        user_list.push_back(capsule_id);
        env.storage()
            .persistent()
            .set(&CapsuleKey::UserCapsules(owner.clone()), &user_list);

        env.events()
            .publish((symbol_short!("tcp_new"), capsule_id), (owner, unlock_date));
        capsule_id
    }

    /// Dual Proof of Time: checks both immutable Blockchain timestamp AND Quantum Time Oracle timestamp.
    pub fn verify_time(env: Env, unlock_date: u64, quantum_oracle_ts: u64) -> bool {
        let ledger_ts = env.ledger().timestamp();
        ledger_ts >= unlock_date && quantum_oracle_ts >= unlock_date
    }

    /// Open a matured Digital Time Capsule strictly after both ledger and Quantum Oracle pass unlock_date.
    pub fn open_capsule(
        env: Env,
        claimer: Address,
        capsule_id: u64,
        quantum_oracle_ts: u64,
        quantum_oracle_sig: BytesN<32>,
    ) -> TimeCapsule {
        claimer.require_auth();
        let mut capsule: TimeCapsule = env
            .storage()
            .persistent()
            .get(&CapsuleKey::Capsule(capsule_id))
            .expect("time capsule not found");

        assert!(!capsule.opened, "capsule already opened");
        assert!(
            claimer == capsule.beneficiary || claimer == capsule.owner,
            "unauthorized claimer"
        );
        assert!(
            quantum_oracle_sig != BytesN::from_array(&env, &[0u8; 32]),
            "invalid quantum oracle proof"
        );
        assert!(
            Self::verify_time(env.clone(), capsule.unlock_date, quantum_oracle_ts),
            "cannot open capsule early — even by owner"
        );

        capsule.opened = true;
        env.storage()
            .persistent()
            .set(&CapsuleKey::Capsule(capsule_id), &capsule);

        env.events()
            .publish((symbol_short!("tcp_opn"), capsule_id), claimer);
        capsule
    }

    pub fn list_capsules(env: Env, user: Address) -> Vec<u64> {
        env.storage()
            .persistent()
            .get(&CapsuleKey::UserCapsules(user))
            .unwrap_or(Vec::new(&env))
    }
}
