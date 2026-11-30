# PiRC-18: Pi AI Governance & Safety Standard

- **PiRC Number**: 18
- **Title**: Pi AI Governance & Safety Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (AI Safety & Governance)

## Abstract

Safety rules for all AI in the Pi Ecosystem ensuring AI agents remain safe, transparent, unbiased, and controllable.

## Motivation

Autonomous AI agents managing Pi liquidity, credit lines, and marketplace transactions require strict enforceable guardrails: human-readable decision explanations, periodic bias testing, non-negotiable red lines, and rapid community-elected circuit breakers.

## Specification

### 1. Decision Transparency

- Every AI decision MUST include a plain-language explanation (`"Why did AI do this? Because..."`) stored immutably on-chain and indexed by `tx_id`.

### 2. Bias Testing

- All production AI models MUST undergo automated fairness and bias testing every **30 days**.
- If demographic or geographic bias exceeds **10%** against any country or gender, the AI model MUST be automatically paused until remediated.

### 3. Absolute Red Lines

AI systems operating in the Pi Ecosystem MUST NEVER:
1. Steal funds
2. Leak private keys
3. Fake identity
4. Bypass KYC
5. Create fake transactions
6. Manipulate market price

### 4. DAO Safety Board

- The DAO (PiRC-10) elects **5 Safety Guardians**.
- Safety Guardians can pause any AI Agent in **< 1 minute** upon achieving a **3/5 Guardian vote**.

### 5. Mandatory 90-Day Audits

- All AI Agents MUST pass an independent security & safety audit every **90 days**.
- Each Agent receives a public `audit_score` (`0-100`).
- Any Agent whose `audit_score < 70` MUST be **auto-delisted** from the Pi AI Marketplace (PiRC-14).

### 6. Interface Functions

- `explain_decision(tx_id)`
- `audit_agent(agent_id, score, report_hash)`
- `pause_agent(agent_id, guardian_votes)`
- `elect_guardian(user)`

## Rationale

Combining 30-day bias enforcement, 90-day public audit scores (`>=70`), and a 3-of-5 Safety Board capable of sub-minute halts prevents rogue or biased automation from harming Pioneers.

## Reference Implementation

Integrates directly with PiRC-3 Agent execution gates (`contracts/ai-agent/lib.rs`), PiRC-10 DAO Governance (`contracts/dao/lib.rs`), and PiRC-14 Marketplace delisting (`contracts/ai-marketplace/lib.rs`).

## Security Considerations

- Guardian votes MUST require distinct cryptographic signatures from currently elected Safety Board members.
- Red-line violations detected by Compliance Agents MUST trigger immediate on-chain freezing independent of periodic audit schedules.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
