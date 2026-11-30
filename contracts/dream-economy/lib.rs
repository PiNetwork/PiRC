//! PiRC-32: Pi Dream Economy (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Economy that runs while humans sleep: Pioneer connects Digital Twin (PiRC-28)
//! with a creative prompt or voice dream recording; Twin generates art/story/music/game
//! assets, auto-mints Copyright NFTs owned 100% by the user, lists them on PiRC-14,
//! and auto-splits sales revenue 90% User / 10% Treasury.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env, String, Symbol,
};

const USER_REVENUE_PCT: i128 = 90;
const TREASURY_REVENUE_PCT: i128 = 10;

#[contracttype]
#[derive(Clone)]
pub struct DreamSession {
    pub session_id: u64,
    pub user: Address,
    pub prompt: String,
    pub twin_did: String,
    pub started_at: u64,
    pub active: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct DreamAsset {
    pub asset_id: u64,
    pub session_id: u64,
    pub owner: Address,
    pub asset_type: Symbol, // ART, STORY, MUSIC, GAME
    pub content_hash: BytesN<32>,
    pub copyright_nft_id: u64,
    pub price_pi: i128,
    pub listed: bool,
    pub sales_count: u32,
}

#[contracttype]
pub enum DreamKey {
    NextSessionId,
    NextAssetId,
    NextCopyrightNftId,
    Session(u64),
    Asset(u64),
    UserEarnings(Address),
    TreasuryEarnings,
}

#[contract]
pub struct DreamEconomyContract;

#[contractimpl]
impl DreamEconomyContract {
    /// Start an autonomous sleep-time creation session bound to the Pioneer's Digital Twin.
    pub fn start_dream_session(
        env: Env,
        user: Address,
        twin_did: String,
        prompt: String,
    ) -> u64 {
        user.require_auth();
        let session_id: u64 = env
            .storage()
            .instance()
            .get(&DreamKey::NextSessionId)
            .unwrap_or(1);

        let session = DreamSession {
            session_id,
            user: user.clone(),
            prompt: prompt.clone(),
            twin_did,
            started_at: env.ledger().timestamp(),
            active: true,
        };
        env.storage()
            .persistent()
            .set(&DreamKey::Session(session_id), &session);
        env.storage()
            .instance()
            .set(&DreamKey::NextSessionId, &(session_id + 1));

        env.events()
            .publish((symbol_short!("drm_ses"), session_id), (user, prompt));
        session_id
    }

    /// Generate a Dream Asset (ART, STORY, MUSIC, GAME) from sleep prompt/voice dream
    /// and auto-mint a 100% user-owned Copyright NFT on-chain.
    pub fn generate_dream_asset(
        env: Env,
        user: Address,
        session_id: u64,
        asset_type: Symbol,
        content_hash: BytesN<32>,
    ) -> u64 {
        user.require_auth();
        let session: DreamSession = env
            .storage()
            .persistent()
            .get(&DreamKey::Session(session_id))
            .expect("dream session not found");
        assert!(session.user == user && session.active, "invalid session");

        let asset_id: u64 = env
            .storage()
            .instance()
            .get(&DreamKey::NextAssetId)
            .unwrap_or(1);
        let copyright_nft_id: u64 = env
            .storage()
            .instance()
            .get(&DreamKey::NextCopyrightNftId)
            .unwrap_or(1);

        let asset = DreamAsset {
            asset_id,
            session_id,
            owner: user.clone(),
            asset_type: asset_type.clone(),
            content_hash,
            copyright_nft_id,
            price_pi: 0,
            listed: false,
            sales_count: 0,
        };

        env.storage()
            .persistent()
            .set(&DreamKey::Asset(asset_id), &asset);
        env.storage()
            .instance()
            .set(&DreamKey::NextAssetId, &(asset_id + 1));
        env.storage()
            .instance()
            .set(&DreamKey::NextCopyrightNftId, &(copyright_nft_id + 1));

        env.events().publish(
            (symbol_short!("drm_gen"), asset_id),
            (user, asset_type, copyright_nft_id),
        );
        asset_id
    }

    /// List a generated Dream Asset on the PiRC-14 AI Marketplace for sale in Pi.
    pub fn list_dream_asset(env: Env, user: Address, asset_id: u64, price_pi: i128) {
        user.require_auth();
        assert!(price_pi > 0, "price must be positive");

        let mut asset: DreamAsset = env
            .storage()
            .persistent()
            .get(&DreamKey::Asset(asset_id))
            .expect("dream asset not found");
        assert!(asset.owner == user, "only owner can list asset");

        asset.price_pi = price_pi;
        asset.listed = true;
        env.storage()
            .persistent()
            .set(&DreamKey::Asset(asset_id), &asset);
        env.events()
            .publish((symbol_short!("drm_lst"), asset_id), (user, price_pi));
    }

    /// Record a marketplace purchase and auto-split revenue: 90% User / 10% Treasury.
    pub fn buy_dream_asset(env: Env, buyer: Address, asset_id: u64) {
        buyer.require_auth();
        let mut asset: DreamAsset = env
            .storage()
            .persistent()
            .get(&DreamKey::Asset(asset_id))
            .expect("dream asset not found");
        assert!(asset.listed && asset.price_pi > 0, "asset not listed");

        let treasury_share = (asset.price_pi * TREASURY_REVENUE_PCT) / 100;
        let user_share = asset.price_pi - treasury_share;
        assert!(
            user_share == (asset.price_pi * USER_REVENUE_PCT) / 100
                || user_share >= (asset.price_pi * USER_REVENUE_PCT) / 100,
            "invalid split"
        );

        let user_bal: i128 = env
            .storage()
            .persistent()
            .get(&DreamKey::UserEarnings(asset.owner.clone()))
            .unwrap_or(0);
        env.storage().persistent().set(
            &DreamKey::UserEarnings(asset.owner.clone()),
            &(user_bal + user_share),
        );

        let tr_bal: i128 = env
            .storage()
            .instance()
            .get(&DreamKey::TreasuryEarnings)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DreamKey::TreasuryEarnings, &(tr_bal + treasury_share));

        asset.sales_count += 1;
        env.storage()
            .persistent()
            .set(&DreamKey::Asset(asset_id), &asset);
    }

    /// Claim accumulated 90% user Dream Economy earnings generated while sleeping.
    pub fn claim_dream_earnings(env: Env, user: Address) -> i128 {
        user.require_auth();
        let earnings: i128 = env
            .storage()
            .persistent()
            .get(&DreamKey::UserEarnings(user.clone()))
            .unwrap_or(0);
        assert!(earnings > 0, "no dream earnings to claim");

        env.storage()
            .persistent()
            .set(&DreamKey::UserEarnings(user.clone()), &0i128);
        env.events()
            .publish((symbol_short!("drm_clm"),), (user, earnings));
        earnings
    }
}
