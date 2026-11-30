# PiRC-46: Pi Eternal Treasury

- **PiRC Number**: 46
- **Title**: Pi Eternal Treasury
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Eternal Economics / Perpetual Endowment)

## Abstract

Treasury that never runs out.

## Motivation

Static treasuries eventually deplete under continuous UBI (`PiRC-24`), infrastructure, and planetary-defense (`PiRC-33`) commitments. An Eternal Treasury that autonomously diversifies principal across productive yield engines, compounds profits, and dynamically paces UBI payouts strictly from net profit guarantees solvency for 1,000+ years without ever going negative.

## Specification

### 1. Autonomous Productive Self-Investment

The Eternal Treasury (`invest_treasury(amount, strategy)`) allocates reserves across four diversified ecosystem engines:
1. **Pi Staking** (`PiRC-7` / `PiRC-13`)
2. **Real World Assets (RWA)** (`PiRC-4` solar, farmland, real estate)
3. **Decentralized Energy Grids** (`PiRC-38`)
4. **Space Economy & Satellites** (`PiRC-23`)

- Earned profits **auto-compound** continuously on-chain.

### 2. Perpetual UBI Solvency Rule

- Net compounded profits permanently fund **Universal Basic Income (`PiRC-24`)** (`fund_ubi_from_treasury()`).
- **Zero-Deficit Invariant**: If realized profit in a cycle is temporarily below target UBI demand, the Treasury **automatically scales down daily UBI payout proportionally** for that cycle—the Eternal Treasury **NEVER goes negative** and never touches locked base principal.

### 3. Core Interface Functions

- `invest_treasury(amount, strategy)`
- `get_treasury_balance()`
- `fund_ubi_from_treasury()`
- `get_treasury_report()`

### 4. Daily On-Chain Public Transparency

- Every investment allocation, realized profit yield, UBI transfer, and reserve ratio MUST be published in a **daily on-chain public transparency report** (`get_treasury_report()`).

## Rationale

Paying UBI strictly from sustainable productive yields across staking, RWAs, solar energy, and space assets while enforcing a mathematical non-negativity invariant makes Pioneer Universal Basic Income permanently self-sustaining.

## Reference Implementation

Rust Soroban smart contract located at [`contracts/eternal-treasury/lib.rs`](contracts/eternal-treasury/lib.rs).

## Security Considerations

- `fund_ubi_from_treasury` MUST enforce `payout <= realized_profit_pool` so base endowment principal cannot be eroded.
- Strategy allocations MUST inherit `PiRC-13` per-tx and weekly exposure limits plus `PiRC-18` Guardian freeze.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
