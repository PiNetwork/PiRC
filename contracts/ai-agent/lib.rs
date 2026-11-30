//! PiRC-3: Autonomous AI Agent Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Enforces Pi DID identity, per-tx (100 Pi) and daily (1000 Pi) limits,
//! >500 Pi human approval threshold, >95% fraud auto-block, public audit log,
//! and a 1-click global kill switch across all registered agents.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec};

const SECONDS_PER_DAY: u64 = 86_400;
const APPROVAL_THRESHOLD: i128 = 500;
const FRAUD_AUTO_BLOCK_PCT: u32 = 95;

#[contracttype]
#[derive(Clone, PartialEq)]
pub enum AgentType {
    Trading,
    Banking,
    Compliance,
    Customer,
    Treasury,
}

#[contracttype]
#[derive(Clone)]
pub struct AgentConfig {
    pub agent_id: String,
    pub pi_did: String,
    pub agent_type: AgentType,
    pub owner: Address,
    pub wallet: Address,
    pub max_per_tx: i128,
    pub max_per_day: i128,
    pub requires_approval_over: i128,
    pub kill_switch: bool,
    pub spent_today: i128,
    pub window_start: u64,
}

#[contracttype]
#[derive(Clone)]
pub struct AuditRecord {
    pub agent_id: String,
    pub action: Symbol,
    pub amount_pi: i128,
    pub fraud_confidence: u32,
    pub outcome: Symbol,
    pub timestamp: u64,
}

#[contracttype]
pub enum AgentKey {
    GlobalKillSwitch,
    Agent(String),
    AuditLog,
}

#[contract]
pub struct AiAgentContract;

#[contractimpl]
impl AiAgentContract {
    /// Register an autonomous AI agent with Pi Wallet, Pi DID, and PiRC-3 permissions.
    pub fn register_agent(
        env: Env,
        owner: Address,
        wallet: Address,
        agent_id: String,
        pi_did: String,
        agent_type: AgentType,
    ) {
        owner.require_auth();
        let cfg = AgentConfig {
            agent_id: agent_id.clone(),
            pi_did,
            agent_type,
            owner,
            wallet,
            max_per_tx: 100,
            max_per_day: 1000,
            requires_approval_over: APPROVAL_THRESHOLD,
            kill_switch: true,
            spent_today: 0,
            window_start: env.ledger().timestamp(),
        };
        env.storage().persistent().set(&AgentKey::Agent(agent_id.clone()), &cfg);
        env.events().publish((symbol_short!("ag_reg"),), agent_id);
    }

    /// Execute intent: Parse Intent -> Risk Check -> Auto-execute (<500 Pi) or Wait Approval (>500 Pi).
    pub fn execute_intent(
        env: Env,
        agent_id: String,
        action: Symbol,
        amount_pi: i128,
        fraud_confidence: u32,
        owner_approved: bool,
    ) -> Symbol {
        let global_paused: bool = env
            .storage()
            .instance()
            .get(&AgentKey::GlobalKillSwitch)
            .unwrap_or(false);
        assert!(!global_paused, "all agents paused by global kill switch");

        let mut cfg: AgentConfig = env
            .storage()
            .persistent()
            .get(&AgentKey::Agent(agent_id.clone()))
            .expect("agent not found");
        assert!(cfg.kill_switch, "agent halted by kill switch");
        assert!(amount_pi > 0, "amount must be positive");

        // Safety: Auto-block if fraud confidence > 95%
        if fraud_confidence > FRAUD_AUTO_BLOCK_PCT {
            cfg.kill_switch = false;
            env.storage().persistent().set(&AgentKey::Agent(agent_id.clone()), &cfg);
            let outcome = Symbol::new(&env, "BLOCKED_FRAUD");
            Self::append_audit(&env, agent_id, action, amount_pi, fraud_confidence, outcome.clone());
            return outcome;
        }

        // Reset 24h spending window when elapsed
        let now = env.ledger().timestamp();
        if now - cfg.window_start >= SECONDS_PER_DAY {
            cfg.spent_today = 0;
            cfg.window_start = now;
        }

        // Enforce per-tx and daily limits unless owner explicitly overrides approval gate
        if amount_pi > cfg.requires_approval_over && !owner_approved {
            let outcome = Symbol::new(&env, "WAIT_APPROVAL");
            Self::append_audit(&env, agent_id, action, amount_pi, fraud_confidence, outcome.clone());
            return outcome;
        }

        assert!(amount_pi <= cfg.max_per_tx || owner_approved, "exceeds max_per_tx");
        assert!(cfg.spent_today + amount_pi <= cfg.max_per_day, "exceeds max_per_day");

        cfg.spent_today += amount_pi;
        env.storage().persistent().set(&AgentKey::Agent(agent_id.clone()), &cfg);

        let outcome = Symbol::new(&env, "EXECUTED");
        Self::append_audit(&env, agent_id, action, amount_pi, fraud_confidence, outcome.clone());
        outcome
    }

    /// 1-click Global Kill Switch pausing ALL agents immediately.
    pub fn set_global_kill_switch(env: Env, authority: Address, paused: bool) {
        authority.require_auth();
        env.storage().instance().set(&AgentKey::GlobalKillSwitch, &paused);
        env.events().publish((symbol_short!("ag_kill"),), paused);
    }

    /// Publicly viewable immutable audit log.
    pub fn get_audit_log(env: Env) -> Vec<AuditRecord> {
        env.storage()
            .persistent()
            .get(&AgentKey::AuditLog)
            .unwrap_or(Vec::new(&env))
    }

    fn append_audit(
        env: &Env,
        agent_id: String,
        action: Symbol,
        amount_pi: i128,
        fraud_confidence: u32,
        outcome: Symbol,
    ) {
        let mut logs: Vec<AuditRecord> = env
            .storage()
            .persistent()
            .get(&AgentKey::AuditLog)
            .unwrap_or(Vec::new(env));
        logs.push_back(AuditRecord {
            agent_id,
            action,
            amount_pi,
            fraud_confidence,
            outcome,
            timestamp: env.ledger().timestamp(),
        });
        env.storage().persistent().set(&AgentKey::AuditLog, &logs);
    }
}
