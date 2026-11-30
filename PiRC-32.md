# PiRC-32: Pi Dream Economy

- **PiRC Number**: 32
- **Title**: Pi Dream Economy
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Ultimate Creative Economy / AI Twin Commerce)

## Abstract

Economy that runs while humans sleep. AI creates value from dreams and creativity.

## Motivation

Human creativity peaks during rest and dream states, yet roughly one-third of every Pioneer's lifetime passes economically idle. Pairing each Pioneer's `PiRC-28` Digital Twin with `PiRC-14` AI Marketplace distribution and automated smart-contract royalty splitting enables Pioneers to turn sleep-time prompts and recorded dreams into sovereign, copyright-protected digital assets that earn Pi 24/7.

## Specification

### 1. Autonomous Sleep Creation Flow

1. Before sleep, a Pioneer connects their Digital Twin (`PiRC-28`) with a creative prompt (for example: `"Create 3 songs"`).
2. While the Pioneer sleeps, the Digital Twin synthesizes the requested creative assets.
3. Finished works are automatically packaged, listed on the **Pi AI Marketplace (`PiRC-14`)**, and sold in Pi.

### 2. Automated Revenue Split

- **90% User** (Pioneer creator)
- **10% Treasury** (`PiRC-13` Autonomous Treasury)
- Revenue MUST be split automatically via Soroban Smart Contract upon every purchase, with claimable user balances updated atomically.

### 3. Voice Dream Input

- Pioneers MAY record morning or nocturnal dreams via voice note; the AI converts recorded dream narratives into **art**, **story**, **music**, or **interactive games**.

### 4. Core Interface Functions

- `start_dream_session(user, prompt)`
- `generate_dream_asset(prompt)`
- `list_dream_asset(asset_id)`
- `claim_dream_earnings(user)`

### 5. Creator Ownership & Copyright NFT

- All generated Dream Assets belong **100% to the user**.
- A verifiable **Copyright NFT** encoding creator DID (`PiRC-8`), prompt hash, asset hash, and timestamp is **auto-minted** on-chain for every generated asset.

## Rationale

Separating the 90/10 revenue split directly inside an immutable Soroban contract guarantees Pioneers capture the overwhelming majority of autonomous creative income while sustainably funding shared ecosystem infrastructure.

## Reference Implementation

Rust Soroban smart contract located at [`contracts/dream-economy/lib.rs`](contracts/dream-economy/lib.rs).

## Security Considerations

- Voice dream recordings MUST be processed under `PiRC-21` Law 4 (Protect Privacy) and never published raw without explicit user session authorization.
- Copyright NFT minting MUST include a content hash so provenance can be proven against unauthorized duplication on `PiRC-14`.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
