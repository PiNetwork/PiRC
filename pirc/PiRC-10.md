# PiRC-10: DAO Governance Standard

- **PiRC Number**: PiRC-10
- **Title**: DAO Governance Standard
- **Author**: KOSASIH
- **Status**: Final
- **Created Date**: 2026-05-01

## Abstract
PiRC-10 defines decentralized proposal creation, Pi-weighted voting, treasury allocation, and trustless auto-execution when voting concludes and quorum is met.

## Motivation
Ecosystem upgrades—such as Solana bridge support, zero-fee corridors, and regional Pioneer branches—must be governed transparently by Pioneers via enforceable smart contract execution.

## Specification
- `create_proposal(env, proposer, title_hash, quorum_pi, end_ts) -> u64`
- `vote(env, voter, proposal_id, support: bool, weight_pi)`
- `execute_proposal(env, proposal_id) -> bool` (auto-executes when `now >= end_ts && yes_votes >= quorum_pi`)

## Rationale
Deterministic quorum and timelock checks ensure approved proposals settle automatically without centralized gatekeeping.

## Reference Implementation
See `contracts/pirc10_dao/src/lib.rs`.

## Security Considerations
Snapshot-weighted voting prevents flash-loan vote manipulation; executed proposals are marked `executed = true` to prevent replay.
