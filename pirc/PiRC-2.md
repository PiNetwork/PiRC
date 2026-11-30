# PiRC-2: Subscription Smart Contract

- **PiRC Number**: PiRC-2
- **Title**: Subscription Smart Contract
- **Author**: KOSASIH
- **Status**: Final
- **Created Date**: 2026-01-22

## Abstract
PiRC-2 specifies a non-custodial recurring payment and subscription standard on Stellar Soroban Rust WASM with cancel-anytime guarantees and an immutable on-chain audit log.

## Motivation
Digital commerce, AI banking tiers, and merchant billing in Pi Network require automated recurring settlements without surrendering custody or hiding cancellation controls.

## Specification
- `create_subscription(env, subscriber, merchant, amount_pi, interval_secs) -> u64`
- `execute_charge(env, sub_id) -> bool`
- `cancel_subscription(env, subscriber, sub_id)` (instant, zero penalty)
- `get_audit_log(env, sub_id) -> Vec<AuditEntry>`

## Rationale
Enforcing explicit interval bounds and per-charge ceiling caps prevents over-debiting while emitting verifiable audit entries for merchants and Pioneers.

## Reference Implementation
See `contracts/pirc2_subscription/src/lib.rs`.

## Security Considerations
Subscribers retain unilateral `cancel_subscription` authority at any ledger height. Execution checks `ledger().timestamp() >= next_charge_ts` to prevent premature double-charging.
