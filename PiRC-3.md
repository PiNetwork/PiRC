# PiRC-3: Autonomous AI Agent Standard

- **PiRC Number**: 3
- **Title**: Autonomous AI Agent Standard
- **Author**: KOSASIH
- **Status**: Draft - Upgraded V2
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (AI Agents)

## Abstract

Standard for AI Agents to transact Pi autonomously, safely, with limits, audit, kill-switch.

## Motivation

Autonomous AI financial agents executing sends, stakes, swaps, and RWA purchases for Pioneers require strict on-chain identity, deterministic spending caps, human approval thresholds, and an instant emergency kill switch.

## Specification

### 1. Agent Identity

- Every Agent MUST have a **Pi Wallet** and a **Pi DID** (`did:pi:...`).
- Supported **Agent Type** values: `TRADING`, `BANKING`, `COMPLIANCE`, `CUSTOMER`, `TREASURY`.

### 2. Permissions JSON

```json
{
  "agent_id": "kosasih_agent_01",
  "owner": "@kosasih",
  "max_per_tx": "100 Pi",
  "max_per_day": "1000 Pi",
  "max_per_month": "10000 Pi",
  "allowed_actions": ["SEND", "STAKE", "BUY_RWA", "SWAP"],
  "blocked_actions": ["WITHDRAW_EXTERNAL", "CHANGE_LIMITS"],
  "requires_approval_over": "500 Pi",
  "requires_2fa_over": "1000 Pi",
  "kill_switch": true,
  "version": "2.0"
}
```

### 3. Execution Flow

`Parse Intent -> Risk Check -> If <500 Pi Auto-execute via Soroban -> If >500 Pi Wait Approval -> Log Tx Hash on-chain`

### 4. Multi-Agent Voting

- For major decisions (`Change APY`, `Transfer >500 Pi`, `Treasury change`), at least **3/5 Agents** MUST agree before execution.
- Each Agent casts an on-chain vote (`YES` / `NO` / `ABSTAIN`) accompanied by a deterministic reason hash.
- If the vote fails to reach 3/5 consensus within the voting window, the proposal MUST auto-cancel.

### 5. Safety

- **Kill Switch**: Pauses ALL Agents in 1 click.
- **Auto-Block**: Automatically blocks any transaction where fraud confidence `>95%`.
- **Audit Log**: Immutable on-chain audit log viewable by anyone.

### 6. Quantum-Ready Security

- All Agent Wallets MUST use Post-Quantum Encryption (**Dilithium** for signatures and **Kyber** for key exchange).
- Private keys MUST NEVER be exposed to any LLM prompt, context window, or external telemetry stream.

## Rationale

Separating low-value autonomous execution (`<500 Pi`) from high-value approval gates (`>500 Pi`), backed by a global 1-click kill switch and 95% fraud auto-blocking, allows safe 24/7 AI banking operations.

## Reference Implementation

Rust Soroban implementation located at [`contracts/ai-agent/lib.rs`](contracts/ai-agent/lib.rs).

## Security Considerations

- Owner signature (`owner.require_auth()`) is mandatory for agent registration, high-value approvals, and kill-switch activation.
- Daily spend windows reset strictly after 86,400 seconds to prevent burst draining.
- Fraud scores `>95%` immediately halt execution and record an audit event.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
