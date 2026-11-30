#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
pub enum DidKey {
    Uri(Address),
    Score(Address),
}

#[contract]
pub struct PiRC8DidScore;

#[contractimpl]
impl PiRC8DidScore {
    pub fn register_did(env: Env, owner: Address, did_uri: String) {
        owner.require_auth();
        env.storage().persistent().set(&DidKey::Uri(owner), &did_uri);
    }

    pub fn compute_pi_score(env: Env, user: Address, activity: u32, staking: u32, repayment: u32, tx_score: u32) -> u32 {
        let weighted = (activity.min(1000) * 25 + staking.min(1000) * 25 + repayment.min(1000) * 35 + tx_score.min(1000) * 15) / 100;
        let clamped = weighted.min(1000);
        env.storage().persistent().set(&DidKey::Score(user), &clamped);
        clamped
    }
}
