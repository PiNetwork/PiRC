# PiRC-10: DAO Governance Standard

- **PiRC Number**: 10
- **Title**: DAO Governance Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Category**: Standards Track (Governance)

## Abstract

Decentralized Governance for Pi Ecosystem.

## Motivation

Ecosystem upgrades, fee changes, cross-chain expansions, and treasury allocations must be governed transparently by Pioneers with trustless on-chain execution.

## Specification

### Proposals

- Eligibility: Anyone holding `>10 Pi` can create a proposal.
- Submission Cost: `10 Pi` (deposited to DAO Treasury).
- Fields: `Title`, `Description`, `Voting Period: 7 days`.

### Voting & Quorum

- Weight: `1 Pi = 1 Vote`.
- Quorum: `10%` of total circulating supply MUST vote for validity.

### Execution & Treasury

- **Auto-Execution**: If `Yes > 60%` and `Quorum` is met, the Smart Contract auto-executes the proposal with no human needed.
- **Treasury**: DAO Treasury is managed directly by the Smart Contract; all spending MUST be voted on.
- **Example Proposals**: `Lower Fees to 0%`, `Add Solana Support`, `Open New Region`.

## Rationale

Requiring a `10 Pi` proposal deposit prevents governance spam, while a `>60%` supermajority and `10%` quorum threshold ensures high-conviction autonomous execution.

## Reference Implementation

Rust Soroban implementation located at [`contracts/dao/lib.rs`](contracts/dao/lib.rs).

## Security Considerations

- Voters can only cast one vote per proposal ID (`has_voted` mapping) to prevent double-voting.
- `execute_proposal` MUST verify `now >= end_ts`, `total_votes >= quorum`, `yes_votes * 100 > total_votes * 60`, and `!executed` atomically.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
