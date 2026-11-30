# PiRC-13: Autonomous Treasury Standard

- **PiRC Number**: 13
- **Title**: Autonomous Treasury Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Treasury & DAO)

## Abstract

Standard for AI to manage DAO / Ecosystem Treasury autonomously.

## Motivation

DAO and ecosystem treasuries require continuous liquidity management, automated market-stabilizing buybacks, disciplined portfolio rebalancing, and transparent profit distribution without exposing funds to unchecked single-transaction drains.

## Specification

### 1. Treasury Functions

- `get_balance() -> i128`
- `auto_buyback(amount: i128, price_drop_24h_pct: u32)`
- `auto_distribute_profit(profit_pi: i128, dao_voted_yes: bool)`
- `auto_rebalance(rebalance_pct: u32)`
- `emergency_freeze(caller: Address, frozen: bool)`

### 2. Autonomous Execution Rules

- **Auto-Buyback**: Allowed ONLY if `treasury_balance > 1,000,000 Pi` AND 24-hour market price drop `> 10%`.
- **Profit Distribution**: Allowed ONLY if `profit > 0` AND DAO governance voted `YES` (PiRC-10).
- **Rebalancing**: Maximum **10% per day** of total treasury allocation.

### 3. Hard Risk Limits

- **Per-Transaction Cap**: Maximum **5% of Treasury** per single transaction.
- **Weekly Cap**: Maximum **20% of Treasury per week** without an explicit DAO vote override.

### 4. Immutable Audit Trail

- Every treasury execution MUST emit and persist an on-chain audit record containing:
  - `reason`
  - `agent_id`
  - `vote_result`
  - `amount` and `timestamp`

### 5. Human Override

- Founder or DAO governance MUST be able to trigger `emergency_freeze()` in **1 click**, immediately halting all autonomous treasury disbursements.

## Rationale

Hardcoding the 1M Pi buyback floor, 10% price-drop trigger, 5% single-tx cap, and 20% weekly cap inside Soroban storage prevents runaway AI treasury operations even if external market feeds exhibit extreme volatility.

## Reference Implementation

Rust Soroban implementation located at [`contracts/treasury/lib.rs`](contracts/treasury/lib.rs).

## Security Considerations

- `emergency_freeze` MUST supersede all buyback, profit distribution, and rebalance calls until explicitly lifted by authorized governance.
- Rolling 7-day outflow counters MUST enforce the 20% weekly cap when no DAO override vote is recorded.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
