#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
#[derive(Clone)]
pub struct Proposal {
    pub id: u64,
    pub title: String,
    pub yes_votes: i128,
    pub no_votes: i128,
    pub quorum_pi: i128,
    pub end_ts: u64,
    pub executed: bool,
}

#[contracttype]
pub enum DaoKey {
    NextId,
    Proposal(u64),
}

#[contract]
pub struct PiRC10Dao;

#[contractimpl]
impl PiRC10Dao {
    pub fn create_proposal(env: Env, proposer: Address, title: String, quorum_pi: i128, duration_secs: u64) -> u64 {
        proposer.require_auth();
        let id: u64 = env.storage().instance().get(&DaoKey::NextId).unwrap_or(1);
        let prop = Proposal {
            id,
            title,
            yes_votes: 0,
            no_votes: 0,
            quorum_pi,
            end_ts: env.ledger().timestamp() + duration_secs,
            executed: false,
        };
        env.storage().persistent().set(&DaoKey::Proposal(id), &prop);
        env.storage().instance().set(&DaoKey::NextId, &(id + 1));
        id
    }

    pub fn vote(env: Env, voter: Address, proposal_id: u64, support: bool, weight_pi: i128) {
        voter.require_auth();
        let mut prop: Proposal = env.storage().persistent().get(&DaoKey::Proposal(proposal_id)).unwrap();
        assert!(!prop.executed, "already executed");
        if support { prop.yes_votes += weight_pi; } else { prop.no_votes += weight_pi; }
        env.storage().persistent().set(&DaoKey::Proposal(proposal_id), &prop);
    }

    pub fn execute_proposal(env: Env, proposal_id: u64) -> bool {
        let mut prop: Proposal = env.storage().persistent().get(&DaoKey::Proposal(proposal_id)).unwrap();
        if !prop.executed && env.ledger().timestamp() >= prop.end_ts && prop.yes_votes >= prop.quorum_pi && prop.yes_votes > prop.no_votes {
            prop.executed = true;
            env.storage().persistent().set(&DaoKey::Proposal(proposal_id), &prop);
            return true;
        }
        false
    }
}
