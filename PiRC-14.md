# PiRC-14: Pi AI Marketplace Standard

- **PiRC Number**: 14
- **Title**: Pi AI Marketplace Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (AI Marketplace)

## Abstract

Marketplace where Pioneers can buy and sell AI Agents built on PiRC-3.

## Motivation

Independent AI builders creating PiRC-3 compliant trading, compliance, treasury, and banking agents need an open, trustless storefront on Pi Network with verifiable audit scores, deterministic revenue splits, and community-enforced fraud delisting.

## Specification

### 1. Agent Listing Metadata

Developers MUST register each listed agent with:
- `name`: Display name
- `description`: Functional summary
- `agent_type`: `TRADING`, `BANKING`, `COMPLIANCE`, `CUSTOMER`, or `TREASURY`
- `price_pi`: Price in Pi (one-time OR PiRC-2 recurring subscription)
- `performance_history`: Verifiable historical performance hash/summary
- `audit_score`: Security audit score (`0-100`)

### 2. Purchase & Auto-Deployment

- Buyers pay in Pi via **PiRC-2 Subscription** or **one-time payment**.
- Upon settlement, the agent is automatically deployed/assigned to the buyer's Pi Wallet bound to a PiRC-3 **Permissions JSON** configuration.

### 3. On-Chain Ratings & Fraud Reporting

- Verified buyers MAY submit a `1-5 stars` rating and on-chain review hash.
- Any user MAY call `report_agent(agent_id, reason)`. Agents flagged for confirmed malicious behavior can be delisted by DAO governance (PiRC-10).

### 4. Smart Contract Revenue Split

Every marketplace purchase MUST auto-split proceeds deterministically on-chain:
- **80%** -> Developer
- **10%** -> Autonomous Treasury (PiRC-13)
- **10%** -> PiRC Ecosystem Fund

### 5. Contract Functions

- `list_agent(developer: Address, name: String, description: String, agent_type: Symbol, price_pi: i128, is_subscription: bool, audit_score: u32) -> u64`
- `buy_agent(buyer: Address, agent_id: u64)`
- `rate_agent(buyer: Address, agent_id: u64, stars: u32, review: String)`
- `report_agent(reporter: Address, agent_id: u64, reason: String)`

## Rationale

Enforcing the 80/10/10 split at settlement and binding every sold agent to PiRC-3 permission caps aligns developer incentives with ecosystem sustainability and user safety.

## Reference Implementation

Rust Soroban implementation located at [`contracts/ai-marketplace/lib.rs`](contracts/ai-marketplace/lib.rs).

## Security Considerations

- Only wallets that have purchased `agent_id` MAY submit `rate_agent` reviews to prevent Sybil rating manipulation.
- Integer division dust from the 80/10/10 split MUST be reconciled cleanly so total split payouts never exceed `price_pi`.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
