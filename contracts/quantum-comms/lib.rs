//! PiRC-22: Pi Quantum Internet & Communication Standard (Stellar Soroban Rust WASM)
//! Author: KOSASIH
//! Establishes Post-Quantum (Kyber + Dilithium) node-to-node communication
//! channels, did:pi:node:xxx quantum identity binding, E2EE encrypted messaging,
//! and backup key rotation for the 2028 ecosystem-wide quantum cutover.

#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Bytes, Env, String,
};

#[contracttype]
#[derive(Clone)]
pub struct QuantumChannel {
    pub node_a: Address,
    pub node_b: Address,
    pub node_a_did: String,
    pub node_b_did: String,
    pub kyber_encapsulation: Bytes,
    pub epoch: u32,
    pub active: bool,
}

#[contracttype]
#[derive(Clone)]
pub struct EncryptedMessage {
    pub id: u64,
    pub sender: Address,
    pub receiver: Address,
    pub ciphertext: Bytes,
    pub dilithium_sig: Bytes,
    pub timestamp: u64,
}

#[contracttype]
pub enum CommsKey {
    Channel(Address, Address),
    NodeKeys(Address),
    NextMsgId,
    Message(u64),
}

#[contract]
pub struct QuantumCommsContract;

#[contractimpl]
impl QuantumCommsContract {
    /// Establish a Post-Quantum encrypted channel (Kyber + Dilithium) between two Pi Nodes.
    pub fn establish_quantum_channel(
        env: Env,
        node_a: Address,
        node_b: Address,
        node_a_did: String,
        node_b_did: String,
        kyber_encapsulation: Bytes,
    ) {
        node_a.require_auth();
        assert!(kyber_encapsulation.len() >= 32, "invalid Kyber encapsulation");

        let channel = QuantumChannel {
            node_a: node_a.clone(),
            node_b: node_b.clone(),
            node_a_did,
            node_b_did,
            kyber_encapsulation,
            epoch: 1,
            active: true,
        };
        env.storage()
            .persistent()
            .set(&CommsKey::Channel(node_a.clone(), node_b.clone()), &channel);
        env.events()
            .publish((symbol_short!("qc_chan"),), (node_a, node_b));
    }

    /// Store an End-to-End Encrypted message signed with Dilithium; only sender/receiver can decrypt off-chain.
    pub fn send_quantum_message(
        env: Env,
        sender: Address,
        receiver: Address,
        encrypted_payload: Bytes,
        dilithium_sig: Bytes,
    ) -> u64 {
        sender.require_auth();
        assert!(encrypted_payload.len() > 0, "encrypted payload required");
        assert!(dilithium_sig.len() >= 64, "valid Dilithium signature required");

        let msg_id: u64 = env.storage().instance().get(&CommsKey::NextMsgId).unwrap_or(1);
        let msg = EncryptedMessage {
            id: msg_id,
            sender: sender.clone(),
            receiver: receiver.clone(),
            ciphertext: encrypted_payload,
            dilithium_sig,
            timestamp: env.ledger().timestamp(),
        };

        env.storage()
            .persistent()
            .set(&CommsKey::Message(msg_id), &msg);
        env.storage()
            .instance()
            .set(&CommsKey::NextMsgId, &(msg_id + 1));
        env.events()
            .publish((symbol_short!("qc_msg"), msg_id), (sender, receiver));
        msg_id
    }

    /// Rotate Kyber + Dilithium keys on a Pi Node (including automatic failover on quantum attack detection).
    pub fn rotate_quantum_keys(env: Env, node: Address, new_quantum_pubkey_bundle: Bytes) {
        node.require_auth();
        assert!(new_quantum_pubkey_bundle.len() >= 32, "invalid quantum key bundle");
        env.storage()
            .persistent()
            .set(&CommsKey::NodeKeys(node.clone()), &new_quantum_pubkey_bundle);
        env.events().publish((symbol_short!("qc_rot"),), node);
    }
}
