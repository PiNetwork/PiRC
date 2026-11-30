#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, BytesN, Env, Symbol};

#[contracttype]
#[derive(Clone)]
pub struct BridgeTransfer {
    pub id: u64,
    pub sender: Address,
    pub target_chain: Symbol,
    pub amount_pi: i128,
    pub pqc_proof: BytesN<32>,
    pub finalized: bool,
}

#[contracttype]
pub enum BridgeKey {
    NextId,
    Transfer(u64),
}

#[contract]
pub struct PiRC6HyperBridge;

#[contractimpl]
impl PiRC6HyperBridge {
    pub fn initiate_bridge(
        env: Env,
        sender: Address,
        target_chain: Symbol,
        amount_pi: i128,
        pqc_proof: BytesN<32>,
    ) -> u64 {
        sender.require_auth();
        assert!(amount_pi > 0, "amount must be positive");
        let id: u64 = env.storage().instance().get(&BridgeKey::NextId).unwrap_or(1);
        let tx = BridgeTransfer { id, sender, target_chain, amount_pi, pqc_proof, finalized: false };
        env.storage().persistent().set(&BridgeKey::Transfer(id), &tx);
        env.storage().instance().set(&BridgeKey::NextId, &(id + 1));
        id
    }

    pub fn finalize_bridge(env: Env, bridge_id: u64) {
        let mut tx: BridgeTransfer = env.storage().persistent().get(&BridgeKey::Transfer(bridge_id)).unwrap();
        assert!(!tx.finalized, "already finalized");
        tx.finalized = true;
        env.storage().persistent().set(&BridgeKey::Transfer(bridge_id), &tx);
    }
}
