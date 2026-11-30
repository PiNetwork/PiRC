# PiRC-2: Subscription Smart Contract

- **PiRC Number**: 2
- **Title**: Subscription Smart Contract
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Category**: Standards Track (Payments)

## Abstract

Recurring payment via Soroban Smart Contract.

## Motivation

Merchants, SaaS platforms, and decentralized banking services on Pi Network need automated recurring Pi billing without taking custody of user funds or locking subscribers into opaque off-chain agreements.

## Specification

### Contract Functions

- `create_subscription(payer: Address, payee: Address, amount: i128, interval_days: u32, end_date: u64) -> u64`
- `cancel_subscription(id: u64)`
- `execute_payment(id: u64) -> bool`

### Supported Intervals

- Allowed `interval_days` values: `7`, `30`, `90`, `365` days.

### Execution & Retry Policy

- **Auto-execute**: Contract auto-charges on the due date (`ledger_timestamp >= next_due_ts && ledger_timestamp <= end_date`) if the payer's balance is sufficient.
- **Insufficient Balance Handling**: If balance is insufficient, increment `retry_count` and retry up to `3x`. After 3 failed attempts, the contract auto-cancels the subscription and emits a cancellation notification event.
- **Cancel Anytime**: Payer or payee may invoke `cancel_subscription(id)` at any time with immediate effect.

## Rationale

Bounding intervals to standard billing cadences (`7/30/90/365` days) and limiting retries to 3 attempts protects Pioneers from indefinite failed debit loops while giving merchants predictable settlement.

## Reference Implementation

Rust Soroban implementation located at [`contracts/subscription/lib.rs`](contracts/subscription/lib.rs).

## Security Considerations

- `create_subscription` requires `payer.require_auth()`.
- `cancel_subscription` verifies caller is either `payer` or `payee`.
- `execute_payment` enforces time-lock checks (`now >= next_due_ts`) so a subscription cannot be charged twice inside the same billing window.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
