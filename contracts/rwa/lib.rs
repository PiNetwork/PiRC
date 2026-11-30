//! PiRC-4: RWA Tokenization Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Supports Real Estate, Gold Mine, Solar Farm, and Vineyard assets at
//! 1,000,000 fractional tokens per asset, 30-day dividend distribution,
//! and automatic Ownership Certificate NFT minting on purchase.

#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec};

const DIVIDEND_INTERVAL_SECS: u64 = 30 * 86_400;
const STANDARD_TOTAL_TOKENS: i128 = 1_000_000;

#[contracttype]
#[derive(Clone)]
pub struct RwaAsset {
    pub asset_id: Symbol,
    pub asset_type: Symbol, // RealEstate | GoldMine | SolarFarm | Vineyard
    pub location: String,
    pub valuation_usd: i128,
    pub apy_bps: u32,
    pub legal_docs_hash: String,
    pub image_url: String,
    pub total_tokens: i128,
    pub sold_tokens: i128,
    pub last_dividend_ts: u64,
    pub holders: Vec<Address>,
}

#[contracttype]
#[derive(Clone)]
pub struct OwnershipCertificateNft {
    pub nft_id: u64,
    pub owner: Address,
    pub asset_id: Symbol,
    pub tokens: i128,
    pub minted_at: u64,
}

#[contracttype]
pub enum RwaKey {
    Admin,
    Asset(Symbol),
    Holding(Symbol, Address),
    DividendBalance(Address),
    NextNftId,
    Certificate(u64),
}

#[contract]
pub struct RwaContract;

#[contractimpl]
impl RwaContract {
    /// Mint a new fractional RWA pool (default 1,000,000 fractional tokens).
    pub fn mint_rwa(
        env: Env,
        admin: Address,
        asset_id: Symbol,
        asset_type: Symbol,
        location: String,
        valuation_usd: i128,
        apy_bps: u32,
        legal_docs_hash: String,
        image_url: String,
        total_tokens: i128,
    ) {
        admin.require_auth();
        let supply = if total_tokens > 0 { total_tokens } else { STANDARD_TOTAL_TOKENS };
        env.storage().instance().set(&RwaKey::Admin, &admin);

        let asset = RwaAsset {
            asset_id: asset_id.clone(),
            asset_type,
            location,
            valuation_usd,
            apy_bps,
            legal_docs_hash,
            image_url,
            total_tokens: supply,
            sold_tokens: 0,
            last_dividend_ts: env.ledger().timestamp(),
            holders: Vec::new(&env),
        };
        env.storage().persistent().set(&RwaKey::Asset(asset_id.clone()), &asset);
        env.events().publish((symbol_short!("rwa_mint"), asset_id), supply);
    }

    /// Buy fractional RWA tokens and auto-mint an Ownership Certificate NFT.
    pub fn buy_fractional(env: Env, buyer: Address, asset_id: Symbol, amount: i128) -> u64 {
        buyer.require_auth();
        assert!(amount > 0, "amount must be positive");

        let mut asset: RwaAsset = env
            .storage()
            .persistent()
            .get(&RwaKey::Asset(asset_id.clone()))
            .expect("asset not found");
        assert!(asset.sold_tokens + amount <= asset.total_tokens, "insufficient fractional supply");

        asset.sold_tokens += amount;
        if !asset.holders.contains(&buyer) {
            asset.holders.push_back(buyer.clone());
        }
        env.storage().persistent().set(&RwaKey::Asset(asset_id.clone()), &asset);

        let prev: i128 = env
            .storage()
            .persistent()
            .get(&RwaKey::Holding(asset_id.clone(), buyer.clone()))
            .unwrap_or(0);
        env.storage()
            .persistent()
            .set(&RwaKey::Holding(asset_id.clone(), buyer.clone()), &(prev + amount));

        // Auto-mint Ownership Certificate NFT
        let nft_id: u64 = env.storage().instance().get(&RwaKey::NextNftId).unwrap_or(1);
        let cert = OwnershipCertificateNft {
            nft_id,
            owner: buyer.clone(),
            asset_id: asset_id.clone(),
            tokens: amount,
            minted_at: env.ledger().timestamp(),
        };
        env.storage().persistent().set(&RwaKey::Certificate(nft_id), &cert);
        env.storage().instance().set(&RwaKey::NextNftId, &(nft_id + 1));

        env.events().publish((symbol_short!("rwa_buy"), asset_id), (buyer, amount, nft_id));
        nft_id
    }

    /// Auto-distribute 30-day RWA dividends proportionally to all fractional holders.
    pub fn distribute_dividend(env: Env, asset_id: Symbol, total_dividend_pi: i128) -> i128 {
        assert!(total_dividend_pi > 0, "dividend must be positive");
        let mut asset: RwaAsset = env
            .storage()
            .persistent()
            .get(&RwaKey::Asset(asset_id.clone()))
            .expect("asset not found");

        let now = env.ledger().timestamp();
        assert!(now >= asset.last_dividend_ts + DIVIDEND_INTERVAL_SECS, "30-day interval not elapsed");
        assert!(asset.sold_tokens > 0, "no fractional holders");

        let mut distributed: i128 = 0;
        for holder in asset.holders.iter() {
            let holding: i128 = env
                .storage()
                .persistent()
                .get(&RwaKey::Holding(asset_id.clone(), holder.clone()))
                .unwrap_or(0);
            if holding > 0 {
                let payout = (total_dividend_pi * holding) / asset.sold_tokens;
                let prev_div: i128 = env
                    .storage()
                    .persistent()
                    .get(&RwaKey::DividendBalance(holder.clone()))
                    .unwrap_or(0);
                env.storage()
                    .persistent()
                    .set(&RwaKey::DividendBalance(holder), &(prev_div + payout));
                distributed += payout;
            }
        }

        asset.last_dividend_ts = now;
        env.storage().persistent().set(&RwaKey::Asset(asset_id.clone()), &asset);
        env.events().publish((symbol_short!("rwa_div"), asset_id), distributed);
        distributed
    }
}
