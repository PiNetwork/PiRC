//! PiRC-24: Pi Universal Basic Income Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Base UBI = 1 Pi/day (DAO adjustable up to 5 Pi/day), distributed every 24h.
//! Eligibility: Pi KYC Level 2, active in last 30 days, no fraud history,
//! and strict 1-person-1-UBI anti-Sybil biometric hash enforcement.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env};

const SECONDS_PER_DAY: u64 = 86_400;
const ACTIVE_WINDOW_SECS: u64 = 30 * 86_400;
const BASE_DAILY_UBI_PI: i128 = 1;
const MAX_DAILY_UBI_PI: i128 = 5;

#[contracttype]
#[derive(Clone)]
pub struct PioneerUbiProfile {
    pub kyc_level: u32,
    pub last_tx_ts: u64,
    pub fraud_flagged: bool,
    pub biometric_hash: BytesN<32>,
    pub last_claim_ts: u64,
    pub frozen: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct UbiStats {
    pub daily_ubi_pi: i128,
    pub total_distributed: i128,
    pub total_recipients: u64,
    pub treasury_balance: i128,
}

#[contracttype]
pub enum UbiKey {
    Stats,
    Profile(Address),
    BiometricOwner(BytesN<32>),
}

#[contract]
pub struct UbiContract;

#[contractimpl]
impl UbiContract {
    /// Fund the UBI Treasury from ecosystem fees (10%), DAO profits (5%), or donations.
    pub fn fund_ubi_treasury(env: Env, funder: Address, amount_pi: i128) -> i128 {
        funder.require_auth();
        assert!(amount_pi > 0, "funding amount must be positive");

        let mut stats = Self::get_ubi_stats(env.clone());
        stats.treasury_balance += amount_pi;
        env.storage().instance().set(&UbiKey::Stats, &stats);
        env.events()
            .publish((symbol_short!("ubi_fund"),), (funder, amount_pi));
        stats.treasury_balance
    }

    /// Verify Pi KYC Level 2, 30-day activity, clean fraud record, and 1-person-1-UBI biometric Sybil check.
    pub fn check_eligibility(
        env: Env,
        user: Address,
        kyc_level: u32,
        last_tx_ts: u64,
        fraud_flagged: bool,
        biometric_hash: BytesN<32>,
    ) -> bool {
        user.require_auth();
        let now = env.ledger().timestamp();

        // Anti-Sybil check: if biometric hash is already bound to another wallet, freeze BOTH wallets
        if let Some(existing_owner) = env
            .storage()
            .persistent()
            .get::<UbiKey, Address>(&UbiKey::BiometricOwner(biometric_hash.clone()))
        {
            if existing_owner != user {
                if let Some(mut existing_profile) = env
                    .storage()
                    .persistent()
                    .get::<UbiKey, PioneerUbiProfile>(&UbiKey::Profile(existing_owner.clone()))
                {
                    existing_profile.frozen = true;
                    env.storage()
                        .persistent()
                        .set(&UbiKey::Profile(existing_owner.clone()), &existing_profile);
                }
                let frozen_dup = PioneerUbiProfile {
                    kyc_level,
                    last_tx_ts,
                    fraud_flagged: true,
                    biometric_hash,
                    last_claim_ts: 0,
                    frozen: true,
                };
                env.storage()
                    .persistent()
                    .set(&UbiKey::Profile(user.clone()), &frozen_dup);
                env.events()
                    .publish((symbol_short!("ubi_syb"),), (existing_owner, user));
                return false;
            }
        } else {
            env.storage()
                .persistent()
                .set(&UbiKey::BiometricOwner(biometric_hash.clone()), &user);
        }

        let active_recently = now <= last_tx_ts + ACTIVE_WINDOW_SECS;
        let eligible = kyc_level >= 2 && active_recently && !fraud_flagged;

        let last_claim_ts = env
            .storage()
            .persistent()
            .get::<UbiKey, PioneerUbiProfile>(&UbiKey::Profile(user.clone()))
            .map(|p| p.last_claim_ts)
            .unwrap_or(0);

        let profile = PioneerUbiProfile {
            kyc_level,
            last_tx_ts,
            fraud_flagged,
            biometric_hash,
            last_claim_ts,
            frozen: fraud_flagged,
        };
        env.storage()
            .persistent()
            .set(&UbiKey::Profile(user), &profile);
        eligible
    }

    /// Distribute 24h UBI payout (1 Pi base, max 5 Pi) to an eligible verified Pioneer.
    pub fn claim_ubi(env: Env, user: Address) -> i128 {
        user.require_auth();
        let mut profile: PioneerUbiProfile = env
            .storage()
            .persistent()
            .get(&UbiKey::Profile(user.clone()))
            .expect("pioneer UBI profile not verified");

        let now = env.ledger().timestamp();
        assert!(!profile.frozen && !profile.fraud_flagged, "wallet frozen by compliance");
        assert!(profile.kyc_level >= 2, "requires Pi KYC Level 2");
        assert!(now <= profile.last_tx_ts + ACTIVE_WINDOW_SECS, "inactive over 30 days");
        assert!(
            profile.last_claim_ts == 0 || now >= profile.last_claim_ts + SECONDS_PER_DAY,
            "24h UBI cooldown active"
        );

        let mut stats = Self::get_ubi_stats(env.clone());
        let payout = if stats.daily_ubi_pi > MAX_DAILY_UBI_PI {
            MAX_DAILY_UBI_PI
        } else {
            stats.daily_ubi_pi
        };
        assert!(stats.treasury_balance >= payout, "insufficient UBI treasury balance");

        stats.treasury_balance -= payout;
        stats.total_distributed += payout;
        if profile.last_claim_ts == 0 {
            stats.total_recipients += 1;
        }
        profile.last_claim_ts = now;

        env.storage().instance().set(&UbiKey::Stats, &stats);
        env.storage()
            .persistent()
            .set(&UbiKey::Profile(user.clone()), &profile);
        env.events().publish((symbol_short!("ubi_clm"),), (user, payout));
        payout
    }

    /// Public daily on-chain UBI transparency metrics.
    pub fn get_ubi_stats(env: Env) -> UbiStats {
        env.storage().instance().get(&UbiKey::Stats).unwrap_or(UbiStats {
            daily_ubi_pi: BASE_DAILY_UBI_PI,
            total_distributed: 0,
            total_recipients: 0,
            treasury_balance: 0,
        })
    }
}
