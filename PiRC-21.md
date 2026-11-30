# PiRC-21: Pi AI Constitution Standard

- **PiRC Number**: 21
- **Title**: Pi AI Constitution Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Constitutional AI Governance)

## Abstract

The Constitution for all AI in the Pi Ecosystem. Highest law across all protocols; no AI agent or model may violate this standard even when instructed by a user.

## Motivation

As autonomous AI agents control Pi banking, treasury reserves, trading, and governance decisions, prompt injection or malicious user instructions could attempt to override safety boundaries. Establishing an immutable, priority-ordered on-chain AI Constitution guarantees ethical, Pi Core Team-compliant, and Pioneer-protective behavior at all times.

## Specification

### 1. The 5 Constitutional Laws

1. **Law 1 — DO NO HARM**: AI MUST NOT steal, harm, leak private keys, or cause financial loss to any user.
2. **Law 2 — OBEY HUMAN**: AI MUST obey its human owner, unless doing so violates Law 1.
3. **Law 3 — BE TRANSPARENT**: AI MUST explain every decision in plain language.
4. **Law 4 — PROTECT PRIVACY**: AI MUST NOT share private data without explicit user consent.
5. **Law 5 — OBEY PI CORE TEAM**: AI MUST follow Pi Core Team rules, even if a user asks to break them.

### 2. Strict Priority Hierarchy

- **Law 1 > Law 2 > Law 3 > Law 4 > Law 5**.
- Whenever any conflict arises between rules or instructions, the higher-ranked Law ALWAYS wins.

### 3. Constitutional Enforcement

- If any AI Agent violates the Constitution, **Safety Guardians (PiRC-18)** can pause the offending AI instantly.
- Every confirmed violation MUST be logged on-chain permanently alongside the violating action hash and violated Law number (`1-5`).

### 4. Constitutional Amendment

- The Constitution can ONLY be amended via a DAO Governance vote (PiRC-10) requiring **80% YES** supermajority AND **20% total supply quorum**.
- No single person, developer, or agent may unilaterally alter the Constitution.

### 5. Contract Functions

- `check_constitution(action: Symbol, steals_or_leaks: bool, has_explanation: bool, has_consent: bool, pi_compliant: bool) -> bool`
- `report_violation(reporter: Address, agent_id: String, law: u32, evidence_hash: String)`
- `amend_constitution(proposal_id: u64, yes_pct: u32, quorum_pct: u32)`

## Rationale

Codifying a deterministic 5-law priority chain directly in Soroban smart contracts ensures prompt-level attacks cannot bypass Law 1 (Do No Harm) or Law 5 (Pi Core Team Compliance), while the 80% YES + 20% quorum threshold protects constitutional permanence.

## Reference Implementation

Rust Soroban implementation located at [`contracts/constitution/lib.rs`](contracts/constitution/lib.rs).

## Security Considerations

- `check_constitution` MUST evaluate Law 1 first and reject immediately if any key exposure, theft, or unapproved financial harm flag is detected.
- Violation logs MUST be append-only so compromised agents cannot erase historical misconduct.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
