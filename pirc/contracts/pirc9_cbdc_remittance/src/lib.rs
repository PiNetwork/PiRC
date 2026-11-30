#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol};

#[contracttype]
#[derive(Clone)]
pub struct RemittanceTx {
    pub id: u64,
    pub sender: Address,
    pub corridor: Symbol,
    pub amount_pi: i128,
    pub fee_pi: i128,
}

#[contracttype]
pub enum RemitKey {
    NextId,
    Tx(u64),
    CbdcSupply(Symbol),
}

#[contract]
pub struct PiRC9CbdcRemittance;

#[contractimpl]
impl PiRC9CbdcRemittance {
    pub fn send_remittance(env: Env, sender: Address, corridor: Symbol, amount_pi: i128) -> u64 {
        sender.require_auth();
        assert!(amount_pi > 0, "invalid amount");
        let id: u64 = env.storage().instance().get(&RemitKey::NextId).unwrap_or(1);
        let tx = RemittanceTx { id, sender, corridor, amount_pi, fee_pi: 500_000 }; // 0.5 Pi (6 decimals)
        env.storage().persistent().set(&RemitKey::Tx(id), &tx);
        env.storage().instance().set(&RemitKey::NextId, &(id + 1));
        id
    }

    pub fn issue_cbdc(env: Env, authority: Address, country_code: Symbol, supply_pi: i128) {
        authority.require_auth();
        let prev: i128 = env.storage().persistent().get(&RemitKey::CbdcSupply(country_code.clone())).unwrap_or(0);
        env.storage().persistent().set(&RemitKey::CbdcSupply(country_code), &(prev + supply_pi));
    }
}
