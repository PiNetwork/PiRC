# PiRC-22: Pi Quantum Internet & Communication Standard

- **PiRC Number**: 22
- **Title**: Pi Quantum Internet & Communication Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Networking & Post-Quantum Security)

## Abstract

Standard for quantum-secure communication between Pi Nodes, Pi Wallets, and Pi Apps across the global Pi Network.

## Motivation

Classical TLS and elliptic-curve handshakes between validator nodes and Pioneer wallets are vulnerable to "harvest now, decrypt later" quantum adversaries. Upgrading transport channels and Pi Chat messaging to Kyber + Dilithium protects network consensus and private communications through 2028 and beyond.

## Specification

### 1. Post-Quantum Channel Encryption

- All Pi Node-to-Node communication MUST use **Post-Quantum Encryption (Kyber + Dilithium)**.
- Classical encryption MAY remain enabled strictly as a fallback backup during the transition window.

### 2. End-to-End Encrypted Messaging

- Pi Chat and Pi Messages MUST be **End-to-End Encrypted (E2EE)** using Quantum keys (`Kyber` shared secret + `Dilithium` sender authentication).
- Messages are stored exclusively in encrypted ciphertext form; only the sender and intended receiver can decrypt payloads.

### 3. Quantum Node Identity

- Every Pi Node MUST register a Quantum Decentralized Identifier: `did:pi:node:xxx` bound to its active Quantum public keys.

### 4. Contract Functions

- `establish_quantum_channel(node_a: Address, node_b: Address, node_a_did: String, node_b_did: String, kyber_ciphertext: Bytes)`
- `send_quantum_message(sender: Address, receiver: Address, encrypted_payload: Bytes, dilithium_sig: Bytes)`
- `rotate_quantum_keys(node: Address, new_kyber_pk: Bytes, new_dilithium_pk: Bytes)`

### 5. Network Migration Schedule

- All Pi Nodes MUST migrate to Post-Quantum communication by **2028**.
- Unmigrated legacy nodes receive a **90-day warning** notice, after which they are automatically disconnected from quantum-enforced consensus peers.

### 6. Quantum Attack Response

- If a quantum cryptographic attack or anomalous key compromise is detected, the Network MUST automatically switch channels to pre-staged backup quantum keys and broadcast an alert to all registered nodes.

## Rationale

Mandating `did:pi:node:xxx` registration, 2028 cutover deadlines with 90-day warnings, and automatic backup key failover ensures orderly ecosystem-wide transition to quantum-safe networking.

## Reference Implementation

Rust Soroban implementation located at [`contracts/quantum-comms/lib.rs`](contracts/quantum-comms/lib.rs).

## Security Considerations

- Encrypted payloads MUST never include plaintext private metadata alongside ciphertext envelopes.
- Key rotation (`rotate_quantum_keys`) MUST require node authentication and increment channel epoch numbers to prevent rollback attacks.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
