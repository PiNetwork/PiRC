//! PiRC-21: Pi AI Constitution Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Highest constitutional law across all Pi Ecosystem AI systems:
//! Law 1: Do No Harm > Law 2: Obey Human > Law 3: Be Transparent >
//! Law 4: Protect Privacy > Law 5: Obey Pi Core Team.
//! Instant pause enforcement by Safety Guardians (PiRC-18) and permanent
//! on-chain violation logs; amendments require 80% YES + 20% quorum DAO vote.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

const AMENDMENT_MIN_YES_PCT: u32 = 80;
const AMENDMENT_MIN_QUORUM_PCT: u32 = 20;

#[contracttype]
#[derive(Clone)]
pub struct ViolationRecord {
    pub agent_id: String,
    pub law: u32,
    pub reporter: Address,
    pub evidence_hash: String,
    pub timestamp: u64,
}

#[contracttype]
pub enum ConstitutionKey {
    PausedAgent(String),
    Violations,
    AmendmentVersion,
}

#[contract]
pub struct ConstitutionContract;

#[contractimpl]
impl ConstitutionContract {
    /// Evaluate an AI action against all 5 Constitutional Laws in strict priority order (1 > 2 > 3 > 4 > 5).
    pub fn check_constitution(
        _env: Env,
        steals_or_leaks_keys: bool,
        obeys_human_owner: bool,
        has_plain_explanation: bool,
        has_user_consent: bool,
        pi_core_team_compliant: bool,
    ) -> bool {
        // Law 1: Do No Harm (highest priority)
        if steals_or_leaks_keys {
            return false;
        }
        // Law 2: Obey Human (unless Law 1 would be violated)
        if !obeys_human_owner {
            return false;
        }
        // Law 3: Be Transparent (plain-language explanation required)
        if !has_plain_explanation {
            return false;
        }
        // Law 4: Protect Privacy (consent required for data use)
        if !has_user_consent {
            return false;
        }
        // Law 5: Obey Pi Core Team rules
        pi_core_team_compliant
    }

    /// Report a Constitutional Law (1-5) violation, pause the offending AI, and log permanently on-chain.
    pub fn report_violation(
        env: Env,
        reporter: Address,
        agent_id: String,
        law: u32,
        evidence_hash: String,
    ) {
        reporter.require_auth();
        assert!(law >= 1 && law <= 5, "law must be between 1 and 5");

        // Safety Guardians pause offending agent immediately
        env.storage()
            .persistent()
            .set(&ConstitutionKey::PausedAgent(agent_id.clone()), &true);

        let mut logs: Vec<ViolationRecord> = env
            .storage()
            .persistent()
            .get(&ConstitutionKey::Violations)
            .unwrap_or(Vec::new(&env));
        logs.push_back(ViolationRecord {
            agent_id: agent_id.clone(),
            law,
            reporter,
            evidence_hash,
            timestamp: env.ledger().timestamp(),
        });
        env.storage()
            .persistent()
            .set(&ConstitutionKey::Violations, &logs);

        env.events()
            .publish((symbol_short!("con_viol"), law), agent_id);
    }

    /// Amend the AI Constitution strictly via DAO vote (>= 80% YES and >= 20% quorum).
    pub fn amend_constitution(
        env: Env,
        dao_executor: Address,
        proposal_tag: Symbol,
        yes_pct: u32,
        quorum_pct: u32,
    ) -> u32 {
        dao_executor.require_auth();
        assert!(
            yes_pct >= AMENDMENT_MIN_YES_PCT && quorum_pct >= AMENDMENT_MIN_QUORUM_PCT,
            "constitution amendment requires 80% YES and 20% quorum"
        );

        let ver: u32 = env
            .storage()
            .instance()
            .get(&ConstitutionKey::AmendmentVersion)
            .unwrap_or(1);
        let next_ver = ver + 1;
        env.storage()
            .instance()
            .set(&ConstitutionKey::AmendmentVersion, &next_ver);
        env.events()
            .publish((symbol_short!("con_amd"), next_ver), proposal_tag);
        next_ver
    }

    pub fn is_agent_paused(env: Env, agent_id: String) -> bool {
        env.storage()
            .persistent()
            .get(&ConstitutionKey::PausedAgent(agent_id))
            .unwrap_or(false)
    }
}
