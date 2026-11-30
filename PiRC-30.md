# PiRC-30: Pi Time-Locked Civilization Vault

- **PiRC Number**: 30
- **Title**: Pi Time-Locked Civilization Vault
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Ultimate Inheritance / Generational Vault)

## Abstract

Vault for 10-100 year inheritance. Cannot be opened early, even by Founder.

## Motivation

Multi-generational wealth, tokenized real-world assets (`PiRC-4`), and family memories often vanish when private keys are lost or centralized custodians change rules. A strictly immutable, admin-free Soroban Time-Locked Civilization Vault guarantees assets and personal farewell messages survive intact for 10 to 100 years and unlock solely to cryptographically verified heirs.

## Specification

### 1. Immutable Lock Periods

- Supported canonical lock durations: **10, 25, 50, or 100 years**.
- Once locked on-chain, assets **CANNOT** be unlocked early under any circumstances—**no override, no founder key, no DAO exception**.

### 2. Multi-Factor Heir Verification

To claim a matured vault, the designated heir MUST submit a Zero-Knowledge / cryptographic proof bundle matching the pre-registered heir commitments:

- **Heir DID** (`PiRC-8` `did:pi:username`)
- **Biometric hash** (hashed, never raw)
- **DNA hash** (cryptographic hash commitment only, **never raw genetic data**)
- **Death Certificate hash** of the original vault owner

### 3. Core Interface Functions

- `create_vault(owner, heir, unlock_date, assets)`
- `verify_heir(heir_proof)`
- `claim_vault(vault_id)`
- `add_will_message()`

### 4. Generational Will Message

- The owner MAY attach an encrypted video or text Will Message (`add_will_message()`).
- The message remains sealed in `PiRC-22` / Quantum storage and is automatically decrypted and played when the verified heir claims the vault (e.g., after 50 years).

### 5. Zero-Admin Security Model

- Vault smart contract code is **immutable** once deployed.
- **No admin key**, upgrade proxy, or emergency backdoor exists inside the vault contract.

## Rationale

Removing all administrative keys and requiring cryptographic hashes rather than raw DNA or biometric files guarantees multi-decade sovereign inheritance that protects sensitive family biology while remaining immune to coercion or insider compromise.

## Reference Implementation

Builds on `PiRC-11` post-quantum signature commitments (`contracts/quantum-wallet/lib.rs`) and `PiRC-15` zero-knowledge identity verification.

## Security Considerations

- `create_vault` MUST validate that `unlock_date >= now + 10_years` and `unlock_date <= now + 100_years`.
- Raw DNA sequences and raw biometric templates MUST NEVER be transmitted or stored on-chain—only salted SHA-3 / BLAKE3 commitments.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
