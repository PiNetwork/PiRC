# PiRC-20: Pi Open Data & Interoperability Standard

- **PiRC Number**: 20
- **Title**: Pi Open Data & Interoperability Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Interoperability & Open API)

## Abstract

Standard enabling any Pi app to interoperate seamlessly with any other Pi app and allowing Pi Network to exchange verified messages with external blockchains.

## Motivation

An ecosystem of 100M+ Pioneers across Banking, RWA, Metaverse, and Super Apps needs uniform Open API endpoints, canonical event streams, versioned backward compatibility, and signed cross-chain messaging envelopes.

## Specification

### 1. Open API Endpoints

Every Pi application SHOULD expose standardized JSON REST endpoints authenticated via **Pi Auth** token:
- `GET /balance`
- `GET /transactions`
- `GET /user_profile` *(returned strictly with user consent)*

### 2. Canonical Event Standard

All critical state transitions MUST emit events in the format:

```json
{
  "event_type": "TRANSFER",
  "timestamp": 1796025933,
  "tx_hash": "0x...",
  "actor": "did:pi:kosasih",
  "payload": {}
}
```

Standardized `event_type` values: `TRANSFER`, `STAKE`, `BUY_RWA`, `VOTE`, `MINT`, `BURN`.

### 3. Cross-Chain Message Envelope

Standard message format for `Pi -> Ethereum / Solana / Stellar`:

```json
{
  "from_chain": "pi",
  "to_chain": "stellar",
  "payload": "0x...",
  "signature": "dilithium_or_ed25519_sig",
  "nonce": 42
}
```

### 4. API Versioning & Deprecation Window

- APIs MUST declare explicit version prefixes (`/v1/...`, `/v2/...`).
- When a new API version is released, the previous version MUST remain operational for at least **180 days**.

### 5. Interface Functions

- `get_open_api(app_id)`
- `subscribe_event(event_type)`
- `send_cross_chain_message(message)`

### 6. Privacy Protection

- Open APIs MUST NOT expose private user profile or transaction data without explicit, non-expired user consent (PiRC-16 / PiRC-15).

## Rationale

Standardizing 3 core read endpoints, 6 canonical event types, a nonce-protected cross-chain envelope, and a 180-day deprecation window enables reliable multi-app and multi-chain composability.

## Reference Implementation

Event schemas and cross-chain messages align with PiRC-6 Hyper-Intelligence Bridge and PiRC-16 Super App endpoints (`contracts/super-app/lib.rs`).

## Security Considerations

- Cross-chain receivers MUST verify `signature` and enforce monotonic `nonce` tracking per `(from_chain, sender)` to prevent replay attacks.
- Bearer Pi Auth tokens on `/user_profile` MUST validate explicit consent scope before serializing any user attribute.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
