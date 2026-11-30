# PiRC-8: Decentralized Identity & PI SCORE Standard

- **PiRC Number**: PiRC-8
- **Title**: Decentralized Identity & PI SCORE Standard
- **Author**: KOSASIH
- **Status**: Final
- **Created Date**: 2026-04-02

## Abstract
PiRC-8 defines a W3C-compatible Pi Decentralized Identifier (`did:pi:...`) and an on-chain credit/trust score (`0–1000`) derived deterministically from Pi activity, staking tenure, loan repayment history, and transaction velocity.

## Motivation
100M+ Pioneers globally lack traditional credit bureau coverage. PI SCORE unlocks uncollateralized or low-collateral micro-loans and priority RWA yields using verifiable Pi Network behavior.

## Specification
- **Score Range**: `0` to `1000`
- **Weights**: Pi Activity (`25%`), Staking Duration (`25%`), Loan Repayment (`35%`), Clean Transactions (`15%`)
- `register_did(env, owner, did_uri)`
- `compute_pi_score(env, user, activity, staking, repayment, tx_count) -> u32`

## Rationale
Bounded weighted integer scoring in Soroban prevents floating-point non-determinism across validator nodes.

## Reference Implementation
See `contracts/pirc8_did_score/src/lib.rs`.

## Security Considerations
Only authorized Pi Network KYC/Activity attestors can update score inputs; users control their own `did:pi` recovery keys.
