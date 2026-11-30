# PiRC-8: Decentralized Identity & PI SCORE Standard

- **PiRC Number**: 8
- **Title**: Decentralized Identity & PI SCORE Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Category**: Standards Track (Identity & Credit)

## Abstract

DID + Credit Score for Pi.

## Motivation

Millions of Pioneers worldwide lack access to fair credit scoring. Linking a verifiable Pi Decentralized Identifier (`did:pi:username`) to a transparent, privacy-preserving `0–1000` PI SCORE unlocks instant autonomous banking services.

## Specification

### Decentralized Identity (DID)

- Format: `did:pi:username`
- Linked directly to the Pioneer's Pi Wallet and verifiable via **Pi Auth**.

### PI SCORE Calculation (`0–1000`)

- `30%` **Transaction History** (volume, frequency)
- `25%` **Staking History** (amount, duration)
- `25%` **Loan Repayment** (on-time %)
- `20%` **Community** (Academy completion, Referral reputation, No Fraud)

### Score Tiers

- `0–300`: **Low**
- `301–600`: **Medium**
- `601–800`: **Good**
- `801–1000`: **Excellent**

### Privacy

- User controls exactly what identity attributes are shared.
- Zero-Knowledge Proof (ZKP) verification proves tier eligibility (e.g., `PI SCORE > 700`) without exposing raw transaction history.

## Rationale

Bounded weighted integer weights (`30/25/25/20`) combined with Zero-Knowledge threshold proofs let smart contracts underwrite credit fairly without sacrificing Pioneer privacy.

## Reference Implementation

```rust
// PiRC-8 Deterministic PI SCORE (0-1000)
pub fn compute_pi_score(tx: u32, stake: u32, repay: u32, community: u32) -> u32 {
    let score = (tx.min(1000) * 30 + stake.min(1000) * 25 + repay.min(1000) * 25 + community.min(1000) * 20) / 100;
    score.min(1000)
}
```

## Security Considerations

- Score inputs MUST be attested by verified Pi Network oracles or on-chain Soroban contract state.
- Any confirmed fraud flag MUST zero out the Community weight and drop the score below the autonomous lending threshold.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
