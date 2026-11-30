//! PiRC-16: Pi Super App Protocol Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Registers mini-apps (Banking, Shop, Travel, Academy, Games), enforces
//! Single Pi Auth delegation, explicit user consent JSON with expiry,
//! single-wallet popup protection, and instant permission revocation.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, String, Symbol, Vec,
};

#[contracttype]
#[derive(Clone)]
pub struct MiniApp {
    pub app_id: String,
    pub name: String,
    pub category: Symbol, // Banking | Shop | Travel | Academy | Games
    pub permissions_needed: Vec<Symbol>,
    pub developer: Address,
    pub audit_score: u32,
}

#[contracttype]
#[derive(Clone)]
pub struct ConsentRecord {
    pub app_id: String,
    pub data_type: Symbol,
    pub allowed: bool,
    pub expiry: u64,
}

#[contracttype]
pub enum SuperAppKey {
    App(String),
    Installed(Address),
    Consent(Address, String),
}

#[contract]
pub struct SuperAppContract;

#[contractimpl]
impl SuperAppContract {
    /// Register a mini-app in the Pi Super App Registry with developer and audit score.
    pub fn register_miniapp(
        env: Env,
        developer: Address,
        app_id: String,
        name: String,
        category: Symbol,
        permissions_needed: Vec<Symbol>,
        audit_score: u32,
    ) {
        developer.require_auth();
        assert!(audit_score <= 100, "audit_score must be 0-100");

        let app = MiniApp {
            app_id: app_id.clone(),
            name,
            category,
            permissions_needed,
            developer: developer.clone(),
            audit_score,
        };
        env.storage()
            .persistent()
            .set(&SuperAppKey::App(app_id.clone()), &app);
        env.events()
            .publish((symbol_short!("sa_reg"),), (app_id, developer));
    }

    /// Launch mini-app using single Pi Auth session and record explicit user consent expiry.
    pub fn launch_miniapp(
        env: Env,
        user: Address,
        app_id: String,
        data_type: Symbol,
        allowed: bool,
        expiry: u64,
    ) {
        user.require_auth();
        let _app: MiniApp = env
            .storage()
            .persistent()
            .get(&SuperAppKey::App(app_id.clone()))
            .expect("mini-app not registered");
        let now = env.ledger().timestamp();
        assert!(expiry > now, "consent expiry must be in the future");

        let consent = ConsentRecord {
            app_id: app_id.clone(),
            data_type,
            allowed,
            expiry,
        };
        env.storage()
            .persistent()
            .set(&SuperAppKey::Consent(user.clone(), app_id.clone()), &consent);

        let mut installed: Vec<String> = env
            .storage()
            .persistent()
            .get(&SuperAppKey::Installed(user.clone()))
            .unwrap_or(Vec::new(&env));
        if !installed.contains(&app_id) {
            installed.push_back(app_id.clone());
            env.storage()
                .persistent()
                .set(&SuperAppKey::Installed(user.clone()), &installed);
        }

        env.events()
            .publish((symbol_short!("sa_lnch"),), (user, app_id));
    }

    /// Immediately revoke a mini-app's data sharing and delegated Pi Auth permission.
    pub fn revoke_permission(env: Env, user: Address, app_id: String) {
        user.require_auth();
        let mut consent: ConsentRecord = env
            .storage()
            .persistent()
            .get(&SuperAppKey::Consent(user.clone(), app_id.clone()))
            .expect("consent record not found");
        consent.allowed = false;
        consent.expiry = env.ledger().timestamp();
        env.storage()
            .persistent()
            .set(&SuperAppKey::Consent(user.clone(), app_id.clone()), &consent);
        env.events()
            .publish((symbol_short!("sa_rev"),), (user, app_id));
    }

    /// Return all mini-app IDs installed under the user's Super App profile.
    pub fn get_installed_apps(env: Env, user: Address) -> Vec<String> {
        env.storage()
            .persistent()
            .get(&SuperAppKey::Installed(user))
            .unwrap_or(Vec::new(&env))
    }
}
