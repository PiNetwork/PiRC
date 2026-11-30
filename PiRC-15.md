# PiRC-15: Pi Global Identity & Compliance Standard

- **PiRC Number**: 15
- **Title**: Pi Global Identity & Compliance Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Identity & Compliance)

## Abstract

Global KYC and Compliance standard that respects Pioneer privacy and Pi Core Team rules.

## Motivation

Cross-border remittances, CBDC rails, and tokenized Real World Assets require verifiable KYC, age verification, and jurisdictional sanctions compliance across 50+ countries—without ever leaking sensitive identity documents onto public blockchains.

## Specification

### 1. Decentralized Identity & KYC Tiers

- **DID Format**: `did:pi:username`
- **Verifiable Credentials (W3C VC)**: Issued upon verified Pi KYC checks:
  - **Level 1**: Pi Auth verified
  - **Level 2**: Government ID verified
  - **Level 3**: Proof of Address verified

### 2. Zero-Knowledge Attribute Proofs

- Users MUST be able to generate Zero-Knowledge Proofs (`ZKP`) proving compliance attributes (e.g., `"I am over 18"` or `"I am KYC Level 2"`) without revealing legal name, ID number, or physical address.

### 3. Country-Aware Compliance Engine

- Smart contracts and payment gateways MUST auto-check per country:
  - Sanctions list screening
  - Minimum legal age limit
  - Maximum transaction limit per country
- Any transaction failing a compliance check MUST be automatically blocked on-chain.

### 4. Interface Functions

- `verify_kyc(user, level, credential_hash)`
- `prove_attribute(user, attribute, zk_proof) -> bool`
- `check_sanctions(user, country_code) -> bool`
- `get_compliance_report(country_code)`

### 5. Off-Chain Encrypted Storage & On-Chain Hashes

- **Zero Raw PII On-Chain**: NO raw KYC documents or personal data may EVER be stored on-chain.
- Only cryptographic **hashes** of verifiable credentials are anchored on-chain.
- Raw encrypted KYC payloads remain off-chain under strict **user-controlled access**.

## Rationale

Separating encrypted off-chain PII from on-chain credential hashes and ZKP attribute verifiers satisfies both strict regulatory obligations and Pioneer self-sovereignty.

## Reference Implementation

Integrates with PiRC-8 (`did:pi:username`), PiRC-4 RWA investor gating (`contracts/rwa/lib.rs`), and PiRC-9 Global Remittance & CBDC workflows.

## Security Considerations

- Verifier keys for ZKP circuits MUST be rotated via decentralized governance if cryptographic flaws are discovered.
- Country rule updates MUST emit auditable governance events and never retroactively expose historical user PII.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
