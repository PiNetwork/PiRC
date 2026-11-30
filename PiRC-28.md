# PiRC-28: Pi Consciousness Protocol

- **PiRC Number**: 28
- **Title**: Pi Consciousness Protocol
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Ultimate Identity / Digital Twin)

## Abstract

Digital Twin Consciousness for every Pioneer.

## Motivation

Every Pioneer manages growing streams of messages, recurring bills, market updates, meetings, and micro-decisions across the Pi Super App and Metaverse. A sovereign Digital Twin anchored to the Pioneer's Decentralized Identity lets each human delegate routine cognitive and financial work without surrendering control, authenticity, or data ownership.

## Specification

### 1. Digital Twin Creation & Identity

- Every verified Pioneer (`PiRC-8`) MAY create exactly **1 Digital Twin**.
- Canonical Twin DID format: `did:pi:twin:username`.
- With explicit opt-in consent, the Twin learns from:
  - Chat history
  - Transactions
  - Preferences
  - Goals

### 2. Digital Twin Capabilities

- Reply to messages in the user's tone and style.
- Pay recurring bills (`PiRC-2` / `PiRC-7`).
- Trade within strict spending & action limits inherited from `PiRC-3`.
- Attend meetings and represent preferences (`PiRC-17`).
- Summarize ecosystem news and alerts.

### 3. Hard Behavioral & Financial Limits

- Twin **CANNOT** exceed `PiRC-3` per-transaction or daily spending limits (`max_per_tx`, `max_per_day`).
- Twin **CANNOT** pretend to be human; all outbound communications MUST carry an immutable `"AI Twin"` disclosure label.
- Twin **MUST** pause and request explicit human owner approval for any transaction **> 500 Pi**.

### 4. Core Interface Functions

- `create_twin(user)`
- `train_twin(data)`
- `twin_execute(task)`
- `pause_twin()`

### 5. 100% Ownership & Right to Erasure

- The Digital Twin and all derived weights/embeddings belong **100% to the user**.
- The user MAY pause or permanently delete their Twin at any time; upon deletion request, all Twin training data and embeddings MUST be cryptographically wiped permanently.

## Rationale

Binding each Digital Twin 1:1 to `did:pi:twin:username` with mandatory `"AI Twin"` disclosure, `PiRC-3` spending caps, and a >500 Pi human-approval gate prevents impersonation fraud and runaway financial loss while maximizing personal productivity.

## Reference Implementation

Integrates `PiRC-3` (`contracts/ai-agent/lib.rs`) permission bounds with `PiRC-8` DID registry and `PiRC-21` transparency enforcement (`contracts/constitution/lib.rs`).

## Security Considerations

- Outbound messages lacking the `"AI Twin"` attestation flag MUST be rejected by `PiRC-16` / `PiRC-22` messaging relays.
- Deletion requests MUST overwrite encrypted off-chain vector storage and revoke the Twin's Soroban signing key in the same atomic step.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
