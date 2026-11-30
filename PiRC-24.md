# PiRC-24: Pi Universal Basic Income Standard

- **PiRC Number**: 24
- **Title**: Pi Universal Basic Income Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (UBI & Social Inclusion)

## Abstract

Standard for distributing Universal Basic Income (UBI) in Pi transparently and fairly to every verified Pioneer worldwide.

## Motivation

Empowering 100M+ Pioneers across 50+ countries requires an automated, Sybil-resistant Universal Basic Income rail funded sustainably by ecosystem activity—ensuring every verified human Pioneer participates directly in Pi's AI and financial productivity.

## Specification

### 1. Eligibility Requirements

A Pioneer wallet is eligible for UBI if and only if ALL four conditions hold:
- **Pi KYC Level 2** verified (PiRC-15)
- **Active in last 30 days** (at least `1` settled on-chain transaction)
- **No fraud history** (clean compliance record)
- **One wallet per person** (Sybil check via `did:pi:username` + **Biometric hash**)

### 2. Daily UBI Amount

- **Base UBI**: `1 Pi per day`.
- **Governance Range**: Adjustable upward by DAO Governance vote (PiRC-10) when UBI Treasury reserves permit, capped at **Max 5 Pi per day**.

### 3. Automated Distribution

- Auto-distributed every **24 hours** via Smart Contract from the UBI Treasury.
- **Zero Application Friction**: No manual application required once eligibility criteria are satisfied.

### 4. Sustainable Funding Sources

The UBI Treasury is continuously funded by:
- **10%** of all Pi Ecosystem protocol fees
- **5%** of DAO Treasury profit
- **Voluntary donations** from Pioneers, DAOs, and institutions

### 5. Anti-Sybil Enforcement

- Strictly **One person = One UBI**.
- If a duplicate biometric hash or Sybil identity cluster is detected, **both wallets MUST be immediately frozen** and flagged for Compliance investigation.

### 6. Contract Functions

- `check_eligibility(user: Address, kyc_level: u32, last_tx_ts: u64, fraud_flagged: bool, biometric_hash: BytesN<32>) -> bool`
- `claim_ubi(user: Address) -> i128`
- `fund_ubi_treasury(funder: Address, amount_pi: i128)`
- `get_ubi_stats() -> UbiStats`

### 7. Public Daily Transparency

Every 24h cycle publishes an immutable public on-chain report containing:
- `total_distributed`
- `total_recipients`
- `treasury_balance`

## Rationale

Binding UBI claims to `DID + Biometric hash` deduplication and funding payouts strictly from 10% ecosystem fees + 5% treasury profit prevents inflation while guaranteeing anti-Sybil fairness.

## Reference Implementation

Rust Soroban implementation located at [`contracts/ubi/lib.rs`](contracts/ubi/lib.rs).

## Security Considerations

- Duplicate `biometric_hash` registrations across distinct `Address` keys MUST trigger immediate `frozen = true` state on both accounts.
- `claim_ubi` MUST enforce a strict 86,400-second cooldown between daily payouts and abort if UBI Treasury balance is insufficient.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
