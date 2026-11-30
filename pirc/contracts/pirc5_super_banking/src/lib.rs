#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, Vec};

#[contracttype]
#[derive(Clone)]
pub struct AgentDecision {
    pub id: u64,
    pub action: Symbol,
    pub approvals: u32,
    pub executed: bool,
    pub voters: Vec<Address>,
}

#[contracttype]
pub enum SuperKey {
    NextId,
    Decision(u64),
}

#[contract]
pub struct PiRC5SuperBanking;

#[contractimpl]
impl PiRC5SuperBanking {
    pub fn propose_decision(env: Env, proposer: Address, action: Symbol) -> u64 {
        proposer.require_auth();
        let id: u64 = env.storage().instance().get(&SuperKey::NextId).unwrap_or(1);
        let mut voters = Vec::new(&env);
        voters.push_back(proposer);
        let dec = AgentDecision { id, action, approvals: 1, executed: false, voters };
        env.storage().persistent().set(&SuperKey::Decision(id), &dec);
        env.storage().instance().set(&SuperKey::NextId, &(id + 1));
        id
    }

    pub fn vote_decision(env: Env, agent: Address, decision_id: u64, approve: bool) -> bool {
        agent.require_auth();
        let mut dec: AgentDecision = env.storage().persistent().get(&SuperKey::Decision(decision_id)).unwrap();
        assert!(!dec.executed, "already executed");
        assert!(!dec.voters.contains(&agent), "duplicate vote");
        dec.voters.push_back(agent);
        if approve {
            dec.approvals += 1;
        }
        if dec.approvals >= 3 {
            dec.executed = true;
        }
        env.storage().persistent().set(&SuperKey::Decision(decision_id), &dec);
        dec.executed
    }
}
