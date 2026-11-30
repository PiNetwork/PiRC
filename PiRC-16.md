# PiRC-16: Pi Super App Protocol Standard

- **PiRC Number**: 16
- **Title**: Pi Super App Protocol Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Super App & Ecosystem UX)

## Abstract

Standard for one Pi Super App to host many mini-apps (`Banking`, `Shop`, `Travel`, `Academy`, `Games`) with a single Pi Auth session and a single Pi Wallet.

## Motivation

Pioneers across 50+ countries should not have to repeatedly authenticate, manage fragmented wallets, or grant unbounded data access when moving between Banking, Shop, Travel, Academy, and Games mini-apps. A unified Super App host protocol enforces single-sign-on, explicit withdrawal popups, and revocable consent.

## Specification

### 1. Mini-App Registry

Every mini-app MUST register on-chain with the following metadata structure:

```json
{
  "app_id": "pi_travel_01",
  "name": "Pi Global Travel",
  "category": "Travel",
  "permissions_needed": ["PROFILE_READ", "PAYMENT_REQUEST"],
  "developer": "@pioneer_dev",
  "audit_score": 94
}
```

### 2. Single Pi Auth

- User logs in **once** via Pi Auth at the Super App shell level.
- Scoped authentication tokens are securely delegated to launched mini-apps with **zero re-login**.

### 3. Single Pi Wallet Guard

- One canonical Pi Wallet balance is shared across all installed mini-apps.
- A mini-app **CANNOT** withdraw Pi autonomously; every spend MUST trigger an explicit user approval popup signed by the Super App wallet layer.

### 4. Consent-Gated Data Sharing

Mini-apps may share user data strictly with explicit user consent represented as:

```json
{
  "app_id": "pi_travel_01",
  "data_type": "kyc_tier",
  "allowed": true,
  "expiry": 1798617933
}
```

### 5. Contract Functions

- `register_miniapp(developer, app_id, name, category, permissions_needed, audit_score)`
- `launch_miniapp(user, app_id)`
- `revoke_permission(user, app_id)`
- `get_installed_apps(user)`

### 6. Discovery Requirements

- Conforming Super App directories MUST provide search, category filtering (`Banking`, `Shop`, `Travel`, `Academy`, `Games`), user ratings, and trending rankings.

## Rationale

Centralizing Pi Auth and payment popups inside the Super App host eliminates phishing logins while enabling seamless mini-app composability and instant permission revocation.

## Reference Implementation

Rust Soroban implementation located at [`contracts/super-app/lib.rs`](contracts/super-app/lib.rs).

## Security Considerations

- Mini-app sessions MUST reject expired Consent JSON records automatically.
- Revoking a mini-app's permission (`revoke_permission`) MUST immediately invalidate delegated access tokens and active data-sharing permissions.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
