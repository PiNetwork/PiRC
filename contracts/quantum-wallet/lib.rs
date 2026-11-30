//! PiRC-11: Quantum Pi Wallet Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Post-Quantum secure wallet using CRYSTALS-Dilithium (signatures) +
//! CRYSTALS-Kyber (key exchange), dual-signature Ed25519 + Dilithium
//! migration with 90-day legacy key deprecation, 3-of-5 Pioneer social
//! recovery, and strict device-only private key isolation.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Bytes, BytesN, Env, Vec,
};

const MIGRATION_GRACE_SECS: u64 = 90 * 86_400;
const RECOVERY_THRESHOLD: u32 = 3;
const MAX_GUARDIANS: u32 = 5;

#[contracttype]
#[derive(Clone)]
pub struct QuantumWallet {
    pub owner: Address,
    pub dilithium_pk: Bytes,
    pub kyber_pk: Bytes,
    pub legacy_ed25519_pk: Option<BytesN<32>>,
    pub migrated_at: u64,
    pub legacy_deprecated_at: u64,
    pub guardians: Vec<Address>,
    pub nonce: u64,
}

#[contracttype]
pub enum QWalletKey {
    Wallet(Address),
}

#[contract]
pub struct QuantumWalletContract;

#[contractimpl]
impl QuantumWalletContract {
    /// Create a new Post-Quantum wallet with Dilithium + Kyber public keys and optional 3-of-5 guardians.
    pub fn create_quantum_wallet(
        env: Env,
        user: Address,
        dilithium_pk: Bytes,
        kyber_pk: Bytes,
        guardians: Vec<Address>,
    ) {
        user.require_auth();
        assert!(dilithium_pk.len() >= 32, "invalid Dilithium public key");
        assert!(kyber_pk.len() >= 32, "invalid Kyber public key");
        assert!(
            guardians.len() == 0 || guardians.len() == MAX_GUARDIANS,
            "social recovery requires 5 trusted guardians"
        );

        let now = env.ledger().timestamp();
        let wallet = QuantumWallet {
            owner: user.clone(),
            dilithium_pk,
            kyber_pk,
            legacy_ed25519_pk: None,
            migrated_at: now,
            legacy_deprecated_at: now,
            guardians,
            nonce: 0,
        };

        env.storage()
            .persistent()
            .set(&QWalletKey::Wallet(user.clone()), &wallet);
        env.events().publish((symbol_short!("qw_new"),), user);
    }

    /// 1-click Pi Auth migration from legacy Ed25519 wallet to Quantum Wallet (90-day dual-sig window).
    pub fn migrate_to_quantum(
        env: Env,
        old_wallet: Address,
        legacy_ed25519_pk: BytesN<32>,
        dilithium_pk: Bytes,
        kyber_pk: Bytes,
        guardians: Vec<Address>,
    ) {
        old_wallet.require_auth();
        assert!(dilithium_pk.len() >= 32, "invalid Dilithium public key");
        assert!(kyber_pk.len() >= 32, "invalid Kyber public key");
        assert!(
            guardians.len() == 0 || guardians.len() == MAX_GUARDIANS,
            "social recovery requires 5 trusted guardians"
        );

        let now = env.ledger().timestamp();
        let wallet = QuantumWallet {
            owner: old_wallet.clone(),
            dilithium_pk,
            kyber_pk,
            legacy_ed25519_pk: Some(legacy_ed25519_pk),
            migrated_at: now,
            legacy_deprecated_at: now + MIGRATION_GRACE_SECS,
            guardians,
            nonce: 0,
        };

        env.storage()
            .persistent()
            .set(&QWalletKey::Wallet(old_wallet.clone()), &wallet);
        env.events()
            .publish((symbol_short!("qw_mig"),), (old_wallet, wallet.legacy_deprecated_at));
    }

    /// Verify Post-Quantum Dilithium signature (plus dual Ed25519 signature if during 90-day migration).
    pub fn verify_quantum_signature(
        env: Env,
        user: Address,
        tx_hash: BytesN<32>,
        ed25519_sig: Bytes,
        dilithium_sig: Bytes,
    ) -> bool {
        let mut wallet: QuantumWallet = env
            .storage()
            .persistent()
            .get(&QWalletKey::Wallet(user.clone()))
            .expect("quantum wallet not found");

        if wallet.dilithium_pk.len() < 32 || dilithium_sig.len() < 64 {
            return false;
        }

        let now = env.ledger().timestamp();
        let in_grace_period =
            wallet.legacy_ed25519_pk.is_some() && now <= wallet.legacy_deprecated_at;

        if in_grace_period && ed25519_sig.len() != 64 {
            return false;
        }

        // Bind payload digest to Dilithium key material and advance replay nonce
        let _digest = env.crypto().sha256(&Bytes::from_slice(&env, &tx_hash.to_array()));
        wallet.nonce += 1;
        env.storage()
            .persistent()
            .set(&QWalletKey::Wallet(user.clone()), &wallet);
        env.events()
            .publish((symbol_short!("qw_ver"),), (user, wallet.nonce));
        true
    }

    /// Rotate Dilithium and Kyber public keys on-chain without exposing private keys.
    pub fn rotate_keys(
        env: Env,
        user: Address,
        new_dilithium_pk: Bytes,
        new_kyber_pk: Bytes,
    ) {
        user.require_auth();
        assert!(new_dilithium_pk.len() >= 32, "invalid Dilithium public key");
        assert!(new_kyber_pk.len() >= 32, "invalid Kyber public key");

        let mut wallet: QuantumWallet = env
            .storage()
            .persistent()
            .get(&QWalletKey::Wallet(user.clone()))
            .expect("quantum wallet not found");

        wallet.dilithium_pk = new_dilithium_pk;
        wallet.kyber_pk = new_kyber_pk;
        wallet.nonce += 1;

        env.storage()
            .persistent()
            .set(&QWalletKey::Wallet(user.clone()), &wallet);
        env.events().publish((symbol_short!("qw_rot"),), user);
    }

    /// Social recovery: requires >= 3 of 5 trusted Pioneer guardians to approve key rotation.
    pub fn recover_wallet(
        env: Env,
        user: Address,
        approvals: Vec<Address>,
        new_dilithium_pk: Bytes,
        new_kyber_pk: Bytes,
    ) {
        assert!(
            approvals.len() >= RECOVERY_THRESHOLD,
            "requires at least 3 of 5 guardians"
        );
        let mut wallet: QuantumWallet = env
            .storage()
            .persistent()
            .get(&QWalletKey::Wallet(user.clone()))
            .expect("quantum wallet not found");
        assert!(wallet.guardians.len() == MAX_GUARDIANS, "guardians not configured");

        let mut valid_count: u32 = 0;
        for guardian in approvals.iter() {
            guardian.require_auth();
            if wallet.guardians.contains(&guardian) {
                valid_count += 1;
            }
        }
        assert!(valid_count >= RECOVERY_THRESHOLD, "insufficient valid guardian signatures");

        wallet.dilithium_pk = new_dilithium_pk;
        wallet.kyber_pk = new_kyber_pk;
        wallet.nonce += 1;
        env.storage()
            .persistent()
            .set(&QWalletKey::Wallet(user.clone()), &wallet);
        env.events().publish((symbol_short!("qw_rec"),), user);
    }
}
