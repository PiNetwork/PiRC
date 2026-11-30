# PiRC-11: Quantum Pi Wallet Standard

- **PiRC Number**: 11
- **Title**: Quantum Pi Wallet Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Security & Wallet)

## Abstract

Post-Quantum secure wallet for Pi Network, resistant to quantum computer attacks.

## Motivation

Large-scale quantum computers running Shor's algorithm threaten classical elliptic-curve cryptography (`Ed25519`). Pioneers securing long-term Pi holdings, RWAs, and autonomous AI agent vaults require a seamless, backward-compatible migration path to NIST-standardized post-quantum cryptography without exposing seed phrases.

## Specification

### 1. Post-Quantum Encryption & Signatures

- **Signature Algorithm**: Wallets MUST use **CRYSTALS-Dilithium** (`ML-DSA`) for transaction signing.
- **Key Exchange**: Wallets MUST use **CRYSTALS-Kyber** (`ML-KEM`) for encrypted session and recovery channel negotiation.
- **Dual-Signature Mode**: During the transition period, transactions MUST support dual-signature verification combining classical `Ed25519` + `Dilithium`.

### 2. 1-Click Migration & Key Lifecycle

- Legacy wallets MUST be able to migrate to a Quantum Pi Wallet in **1 click via Pi Auth**.
- Upon migration, legacy `Ed25519` keys remain valid for a **90-day grace period**, after which they are automatically deprecated on-chain.

### 3. Contract Functions

- `create_quantum_wallet(user: Address, dilithium_pk: Bytes, kyber_pk: Bytes)`
- `migrate_to_quantum(old_wallet: Address, dilithium_pk: Bytes, kyber_pk: Bytes)`
- `verify_quantum_signature(tx_hash: BytesN<32>, ed25519_sig: Bytes, dilithium_sig: Bytes) -> bool`
- `rotate_keys(user: Address, new_dilithium_pk: Bytes, new_kyber_pk: Bytes)`

### 4. Social Recovery

- **3-of-5 Trusted Pioneers**: Wallet ownership can be recovered only when at least 3 of 5 designated trusted Pioneer guardians co-sign a recovery operation.
- **Zero Seed Phrase Exposure**: Recovery does not reveal or transmit raw seed phrases.

### 5. Device & Prompt Isolation

- Private keys MUST NEVER leave the user's device enclave or hardware wallet.
- Private keys MUST NEVER appear in any LLM prompt or off-device log.
- Hardware wallet signing MUST be supported as a first-class signer transport.

## Rationale

Combining hybrid `Ed25519` + `Dilithium` signatures during a 90-day migration window guarantees zero downtime for existing Pioneers while establishing quantum resistance and seedless 3-of-5 social recovery.

## Reference Implementation

Rust Soroban implementation located at [`contracts/quantum-wallet/lib.rs`](contracts/quantum-wallet/lib.rs).

## Security Considerations

- Legacy keys past `migration_ts + 90 days` MUST be rejected for single-key signing.
- Guardian lists MUST prevent duplicate addresses and require explicit user authorization during setup or rotation.
- Replay protection nonces MUST increment monotonically per verified quantum signature.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
