//! PiRC-17: Pi Metaverse Identity & Asset Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Links Avatar identities to did:pi:username, mints portable GLB NFT assets
//! (Land, Building, Clothing, Vehicle, Tool), enforces transferable flags,
//! and supports virtual land parcel rentals in Pi.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct Avatar {
    pub owner: Address,
    pub pi_did: String,
    pub model_url: String,
    pub skin: String,
    pub outfit: String,
    pub accessories: Vec<String>,
    pub level: u32,
}

#[contracttype]
#[derive(Clone)]
pub struct MetaverseAsset {
    pub asset_id: u64,
    pub name: String,
    pub world: String,
    pub asset_type: Symbol, // Land | Building | Clothing | Vehicle | Tool
    pub rarity: Symbol,
    pub model_url: String,  // Canonical GLB 3D format for cross-world portability
    pub owner: Address,
    pub transferable: bool,
    pub rented_to: Option<Address>,
    pub rent_until: u64,
}

#[contracttype]
pub enum MetaverseKey {
    Avatar(Address),
    NextAssetId,
    Asset(u64),
}

#[contract]
pub struct MetaverseContract;

#[contractimpl]
impl MetaverseContract {
    /// Create or update a Pioneer Metaverse Avatar linked to did:pi:username.
    pub fn create_avatar(
        env: Env,
        user: Address,
        pi_did: String,
        model_url: String,
        skin: String,
        outfit: String,
        accessories: Vec<String>,
        level: u32,
    ) {
        user.require_auth();
        let avatar = Avatar {
            owner: user.clone(),
            pi_did: pi_did.clone(),
            model_url,
            skin,
            outfit,
            accessories,
            level,
        };
        env.storage()
            .persistent()
            .set(&MetaverseKey::Avatar(user.clone()), &avatar);
        env.events().publish((symbol_short!("mv_avt"),), (user, pi_did));
    }

    /// Mint a portable GLB Metaverse NFT asset (Land, Building, Clothing, Vehicle, Tool).
    pub fn mint_metaverse_asset(
        env: Env,
        owner: Address,
        name: String,
        world: String,
        asset_type: Symbol,
        rarity: Symbol,
        model_url: String,
        transferable: bool,
    ) -> u64 {
        owner.require_auth();
        let asset_id: u64 = env.storage().instance().get(&MetaverseKey::NextAssetId).unwrap_or(1);

        let asset = MetaverseAsset {
            asset_id,
            name,
            world,
            asset_type,
            rarity,
            model_url,
            owner: owner.clone(),
            transferable,
            rented_to: None,
            rent_until: 0,
        };

        env.storage()
            .persistent()
            .set(&MetaverseKey::Asset(asset_id), &asset);
        env.storage()
            .instance()
            .set(&MetaverseKey::NextAssetId, &(asset_id + 1));
        env.events()
            .publish((symbol_short!("mv_mint"), asset_id), owner);
        asset_id
    }

    /// Transfer ownership of a portable Metaverse Asset NFT across worlds.
    pub fn transfer_asset(env: Env, owner: Address, asset_id: u64, new_owner: Address) {
        owner.require_auth();
        let mut asset: MetaverseAsset = env
            .storage()
            .persistent()
            .get(&MetaverseKey::Asset(asset_id))
            .expect("metaverse asset not found");
        assert!(asset.owner == owner, "only owner may transfer asset");
        assert!(asset.transferable, "asset is non-transferable");

        let now = env.ledger().timestamp();
        assert!(now >= asset.rent_until, "cannot transfer while actively rented");

        asset.owner = new_owner.clone();
        asset.rented_to = None;
        env.storage()
            .persistent()
            .set(&MetaverseKey::Asset(asset_id), &asset);
        env.events()
            .publish((symbol_short!("mv_xfr"), asset_id), (owner, new_owner));
    }

    /// Rent a virtual Land parcel NFT for a bounded duration in seconds.
    pub fn rent_land(env: Env, landlord: Address, land_id: u64, renter: Address, duration_secs: u64) {
        landlord.require_auth();
        assert!(duration_secs > 0, "duration must be positive");
        let mut asset: MetaverseAsset = env
            .storage()
            .persistent()
            .get(&MetaverseKey::Asset(land_id))
            .expect("land parcel not found");
        assert!(asset.owner == landlord, "only landlord may rent parcel");

        let now = env.ledger().timestamp();
        asset.rented_to = Some(renter.clone());
        asset.rent_until = now + duration_secs;
        env.storage()
            .persistent()
            .set(&MetaverseKey::Asset(land_id), &asset);
        env.events()
            .publish((symbol_short!("mv_rent"), land_id), (renter, asset.rent_until));
    }
}
