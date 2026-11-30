#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol};

#[contracttype]
#[derive(Clone)]
pub struct AgentPolicy {
    pub agent_id: String,
    pub owner: Address,
    pub max_per_tx: i128,
    pub max_per_day: i128,
    pub requires_approval_over: i128,
    pub kill_switch: bool,
    pub spent_today: i128,
    pub window_start: u64,
}

#[contracttype]
pub enum AgentKey {
    Policy(String),
}

#[contract]
pub struct PiRC3AiAgent;

#[contractimpl]
impl PiRC3AiAgent {
    pub fn register_agent(env: Env, owner: Address, agent_id: String) {
        owner.require_auth();
        let policy = AgentPolicy {
            agent_id: agent_id.clone(),
            owner,
            max_per_tx: 100,
            max_per_day: 1000,
            requires_approval_over: 500,
            kill_switch: true,
            spent_today: 0,
            window_start: env.ledger().timestamp(),
        };
        env.storage().persistent().set(&AgentKey::Policy(agent_id), &policy);
    }

    pub fn execute_intent(
        env: Env,
        agent_id: String,
        action: Symbol,
        amount_pi: i128,
        fraud_score_pct: u32,
        owner_approved: bool,
    ) -> Symbol {
        let mut policy: AgentPolicy = env.storage().persistent().get(&AgentKey::Policy(agent_id.clone())).unwrap();
        assert!(policy.kill_switch, "agent halted by kill switch");
        if fraud_score_pct > 95 {
            policy.kill_switch = false;
            env.storage().persistent().set(&AgentKey::Policy(agent_id), &policy);
            return Symbol::new(&env, "BLOCKED_FRAUD");
        }
        let now = env.ledger().timestamp();
        if now - policy.window_start >= 86400 {
            policy.spent_today = 0;
            policy.window_start = now;
        }
        assert!(amount_pi <= policy.max_per_tx || owner_approved, "exceeds max_per_tx");
        assert!(policy.spent_today + amount_pi <= policy.max_per_day, "exceeds max_per_day");
        if amount_pi > policy.requires_approval_over && !owner_approved {
            return Symbol::new(&env, "WAIT_APPROVAL");
        }
        policy.spent_today += amount_pi;
        env.storage().persistent().set(&AgentKey::Policy(agent_id), &policy);
        let _ = action;
        Symbol::new(&env, "EXECUTED")
    }

    pub fn trigger_kill_switch(env: Env, owner: Address, agent_id: String) {
        owner.require_auth();
        let mut policy: AgentPolicy = env.storage().persistent().get(&AgentKey::Policy(agent_id.clone())).unwrap();
        assert!(policy.owner == owner, "unauthorized");
        policy.kill_switch = false;
        env.storage().persistent().set(&AgentKey::Policy(agent_id), &policy);
    }
}
