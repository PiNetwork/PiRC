#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
#[derive(Clone)]
pub struct RwaAsset {
    pub asset_id: String,
    pub valuation_usd: i128,
    pub total_shares: i128,
    pub sold_shares: i128,
    pub apy_bps: u32,
}

#[contracttype]
pub enum RwaKey {
    Admin,
    Asset(String),
    Holding(String, Address),
    NextCertId,
}

#[contract]
pub struct PiRC4Rwa;

#[contractimpl]
impl PiRC4Rwa {
    pub fn register_asset(env: Env, admin: Address, asset_id: String, valuation_usd: i128, total_shares: i128, apy_bps: u32) {
        admin.require_auth();
        env.storage().instance().set(&RwaKey::Admin, &admin);
        let asset = RwaAsset { asset_id: asset_id.clone(), valuation_usd, total_shares, sold_shares: 0, apy_bps };
        env.storage().persistent().set(&RwaKey::Asset(asset_id), &asset);
    }

    pub fn buy_fractional_rwa(env: Env, buyer: Address, asset_id: String, shares: i128, pi_kyc_verified: bool) -> u64 {
        buyer.require_auth();
        assert!(pi_kyc_verified, "Pi KYC required");
        let mut asset: RwaAsset = env.storage().persistent().get(&RwaKey::Asset(asset_id.clone())).unwrap();
        assert!(asset.sold_shares + shares <= asset.total_shares, "insufficient shares");
        asset.sold_shares += shares;
        env.storage().persistent().set(&RwaKey::Asset(asset_id.clone()), &asset);
        let prev: i128 = env.storage().persistent().get(&RwaKey::Holding(asset_id.clone(), buyer.clone())).unwrap_or(0);
        env.storage().persistent().set(&RwaKey::Holding(asset_id, buyer), &(prev + shares));
        let cert_id: u64 = env.storage().instance().get(&RwaKey::NextCertId).unwrap_or(1);
        env.storage().instance().set(&RwaKey::NextCertId, &(cert_id + 1));
        cert_id
    }
}
