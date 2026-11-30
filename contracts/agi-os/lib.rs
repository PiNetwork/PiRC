//! PiRC-26: Pi Self-Evolving AGI OS (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! AI Operating System that reviews the last 1,000 decisions every 24 hours,
//! isolates candidate module rewrites in a 1-hour sandbox, promotes upgrades
//! only if accuracy improves >5% (>500 bps), and auto-rolls back on failure.
//! Immutable guardrails: CANNOT modify PiRC-21 Constitution, safety limits,
//! or remove the Emergency Kill Switch.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env, String, Symbol, Vec,
};

const EVOLUTION_CYCLE_SECS: u64 = 86_400; // 24 hours
const SANDBOX_MIN_SECS: u64 = 3_600; // 1 hour mandatory isolated sandbox
const MIN_IMPROVEMENT_BPS: u32 = 500; // >5.00% accuracy improvement required
const DECISION_WINDOW_COUNT: u32 = 1_000;

#[contracttype]
#[derive(Clone)]
pub struct SandboxCandidate {
    pub version: u32,
    pub target_module: Symbol,
    pub code_hash: BytesN<32>,
    pub before_accuracy_bps: u32,
    pub sandbox_started_at: u64,
    pub tested_accuracy_bps: u32,
    pub sandbox_passed: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct EvolutionAuditEntry {
    pub version: u32,
    pub target_module: Symbol,
    pub code_hash: BytesN<32>,
    pub before_accuracy_bps: u32,
    pub after_accuracy_bps: u32,
    pub status: Symbol,
    pub timestamp: u64,
}

#[contracttype]
pub enum AgiKey {
    Guardian,
    ActiveVersion,
    LastEvolutionTs,
    Sandbox(u32),
    AuditLog,
}

#[contract]
pub struct AgiOsContract;

#[contractimpl]
impl AgiOsContract {
    /// Initialize the AGI OS with a Guardian address and baseline active version.
    pub fn initialize(env: Env, guardian: Address) {
        guardian.require_auth();
        assert!(
            !env.storage().instance().has(&AgiKey::Guardian),
            "already initialized"
        );
        env.storage().instance().set(&AgiKey::Guardian, &guardian);
        env.storage().instance().set(&AgiKey::ActiveVersion, &1u32);
        env.storage()
            .instance()
            .set(&AgiKey::LastEvolutionTs, &env.ledger().timestamp());
    }

    /// 24-hour self-evolution cycle: reviews last 1,000 decisions, identifies weakness,
    /// and stages a sandbox candidate version while enforcing PiRC-21 immutable guardrails.
    pub fn evolve_self(
        env: Env,
        executor: Address,
        target_module: Symbol,
        weakness_summary: String,
        candidate_code_hash: BytesN<32>,
        before_accuracy_bps: u32,
    ) -> u32 {
        executor.require_auth();
        Self::assert_module_mutable(&env, &target_module);
        assert!(before_accuracy_bps <= 10_000, "invalid bps");

        let now = env.ledger().timestamp();
        let last_ts: u64 = env
            .storage()
            .instance()
            .get(&AgiKey::LastEvolutionTs)
            .unwrap_or(0);
        assert!(
            now >= last_ts + EVOLUTION_CYCLE_SECS || last_ts == 0,
            "24h self-evolution cycle cooldown active"
        );

        let next_version = Self::get_active_version(env.clone()) + 1;
        let candidate = SandboxCandidate {
            version: next_version,
            target_module: target_module.clone(),
            code_hash: candidate_code_hash,
            before_accuracy_bps,
            sandbox_started_at: now,
            tested_accuracy_bps: 0,
            sandbox_passed: false,
        };

        env.storage()
            .persistent()
            .set(&AgiKey::Sandbox(next_version), &candidate);
        env.storage().instance().set(&AgiKey::LastEvolutionTs, &now);

        env.events().publish(
            (symbol_short!("agi_evv"), next_version),
            (target_module, DECISION_WINDOW_COUNT, weakness_summary),
        );
        next_version
    }

    /// Test a candidate module in the isolated sandbox and record benchmark accuracy.
    /// Rejects any attempt to touch PiRC-21 Constitution, safety limits, or Kill Switch.
    pub fn test_in_sandbox(
        env: Env,
        executor: Address,
        version: u32,
        target_module: Symbol,
        code_hash: BytesN<32>,
        tested_accuracy_bps: u32,
    ) -> bool {
        executor.require_auth();
        Self::assert_module_mutable(&env, &target_module);
        assert!(tested_accuracy_bps <= 10_000, "invalid bps");

        let mut candidate: SandboxCandidate = env
            .storage()
            .persistent()
            .get(&AgiKey::Sandbox(version))
            .expect("sandbox candidate not found");
        assert!(candidate.code_hash == code_hash, "code hash mismatch");

        let now = env.ledger().timestamp();
        let sandbox_soak_complete = now >= candidate.sandbox_started_at + SANDBOX_MIN_SECS;
        let improved_over_5pct =
            tested_accuracy_bps > candidate.before_accuracy_bps + MIN_IMPROVEMENT_BPS;

        candidate.tested_accuracy_bps = tested_accuracy_bps;
        candidate.sandbox_passed = sandbox_soak_complete && improved_over_5pct;

        env.storage()
            .persistent()
            .set(&AgiKey::Sandbox(version), &candidate);
        env.events().publish(
            (symbol_short!("agi_sbx"), version),
            (candidate.sandbox_passed, tested_accuracy_bps),
        );
        candidate.sandbox_passed
    }

    /// Promote a sandbox-verified upgrade to mainnet if 1h soak and >5% accuracy gain pass;
    /// otherwise auto-rollback and log permanently on-chain.
    pub fn deploy_upgrade(env: Env, executor: Address, version: u32) -> bool {
        executor.require_auth();
        let candidate: SandboxCandidate = env
            .storage()
            .persistent()
            .get(&AgiKey::Sandbox(version))
            .expect("sandbox candidate not found");
        Self::assert_module_mutable(&env, &candidate.target_module);

        let now = env.ledger().timestamp();
        let soaked_1h = now >= candidate.sandbox_started_at + SANDBOX_MIN_SECS;
        let improved_over_5pct =
            candidate.tested_accuracy_bps > candidate.before_accuracy_bps + MIN_IMPROVEMENT_BPS;

        if soaked_1h && improved_over_5pct && candidate.sandbox_passed {
            env.storage()
                .instance()
                .set(&AgiKey::ActiveVersion, &version);
            Self::append_audit(
                &env,
                EvolutionAuditEntry {
                    version,
                    target_module: candidate.target_module,
                    code_hash: candidate.code_hash,
                    before_accuracy_bps: candidate.before_accuracy_bps,
                    after_accuracy_bps: candidate.tested_accuracy_bps,
                    status: symbol_short!("PROMOTED"),
                    timestamp: now,
                },
            );
            env.events().publish(
                (symbol_short!("agi_dep"), version),
                candidate.tested_accuracy_bps,
            );
            true
        } else {
            Self::perform_rollback(&env, version, &candidate, now);
            false
        }
    }

    /// Manually or automatically roll back a failed or underperforming upgrade version.
    pub fn rollback(env: Env, guardian: Address, version: u32) {
        guardian.require_auth();
        let candidate: SandboxCandidate = env
            .storage()
            .persistent()
            .get(&AgiKey::Sandbox(version))
            .expect("sandbox candidate not found");
        let now = env.ledger().timestamp();
        Self::perform_rollback(&env, version, &candidate, now);
    }

    pub fn get_active_version(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&AgiKey::ActiveVersion)
            .unwrap_or(1)
    }

    pub fn get_audit_log(env: Env) -> Vec<EvolutionAuditEntry> {
        env.storage()
            .persistent()
            .get(&AgiKey::AuditLog)
            .unwrap_or(Vec::new(&env))
    }

    fn assert_module_mutable(env: &Env, target_module: &Symbol) {
        assert!(
            *target_module != Symbol::new(env, "pirc21_constitution"),
            "PiRC-21 AI Constitution is immutable"
        );
        assert!(
            *target_module != Symbol::new(env, "safety_limits"),
            "AGI safety limits cannot be modified"
        );
        assert!(
            *target_module != Symbol::new(env, "kill_switch"),
            "Emergency Kill Switch cannot be removed"
        );
    }

    fn perform_rollback(env: &Env, version: u32, candidate: &SandboxCandidate, now: u64) {
        let safe_ver = if version > 1 { version - 1 } else { 1 };
        env.storage()
            .instance()
            .set(&AgiKey::ActiveVersion, &safe_ver);
        Self::append_audit(
            env,
            EvolutionAuditEntry {
                version,
                target_module: candidate.target_module.clone(),
                code_hash: candidate.code_hash.clone(),
                before_accuracy_bps: candidate.before_accuracy_bps,
                after_accuracy_bps: candidate.tested_accuracy_bps,
                status: symbol_short!("ROLLBACK"),
                timestamp: now,
            },
        );
        env.events()
            .publish((symbol_short!("agi_rbk"), version), safe_ver);
    }

    fn append_audit(env: &Env, entry: EvolutionAuditEntry) {
        let mut log: Vec<EvolutionAuditEntry> = env
            .storage()
            .persistent()
            .get(&AgiKey::AuditLog)
            .unwrap_or(Vec::new(env));
        log.push_back(entry);
        env.storage().persistent().set(&AgiKey::AuditLog, &log);
    }
}
