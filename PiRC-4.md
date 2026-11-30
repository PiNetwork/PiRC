# PiRC-4: RWA Tokenization Standard

- **PiRC Number**: 4
- **Title**: RWA Tokenization Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Category**: Standards Track (RWA)

## Abstract

Fractional ownership of Real World Assets on Pi.

## Motivation

Tokenizing productive international real-world assets enables Pioneers globally to own fractional shares, receive automated yield dividends every 30 days, and hold verifiable on-chain ownership certificates.

## Specification

### Asset Types & Supply

- Supported Asset Types: `Real Estate`, `Gold Mine`, `Solar Farm`, `Vineyard`.
- Standard Supply: Each Asset equals `1,000,000` fractional tokens.

### Required Metadata

- `location`: Asset jurisdiction (Foreign Only, Never Indonesian for example set — e.g., Napa Valley USA, Egypt Eastern Desert, Nile Valley Egypt, Dubai Marina UAE).
- `valuation_usd`: Independent valuation in USD.
- `apy`: Annual Percentage Yield in basis points / percent.
- `legal_docs_hash`: SHA-256 hash of custody and title deed documentation.
- `image_url`: Canonical asset visual URL.

### Functions & Settlement

- `mint_rwa(asset_id: Symbol, total_tokens: i128)`
- `buy_fractional(buyer: Address, amount: i128) -> u64`
- `distribute_dividend(asset_id: Symbol)`
- **Dividend Distribution**: Auto-distributed via Smart Contract every `30 days` proportional to holdings.
- **Ownership Certificate NFT**: Automatically minted on purchase and bound to the buyer's Pi Wallet.

## Rationale

Standardizing every RWA pool at `1,000,000` fractional tokens simplifies pro-rata 30-day dividend accounting and ensures deterministic NFT title issuance.

## Reference Implementation

Rust Soroban implementation located at [`contracts/rwa/lib.rs`](contracts/rwa/lib.rs).

## Security Considerations

- Fractional purchases MUST enforce Pi KYC verification and available supply checks.
- Dividend payout rounding remainders are retained safely in the asset vault without overdrawing reserves.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
