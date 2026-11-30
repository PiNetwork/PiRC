# PiRC-1: Ecosystem Token Standard

- **PiRC Number**: 1
- **Title**: Ecosystem Token Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Category**: Standards Track (Token)

## Abstract

Standard interface for fungible tokens on Pi Network.

## Motivation

Pioneers and ecosystem builders require a deterministic, interoperable fungible token interface across Pi Network wallets, decentralized exchanges, autonomous banking modules, and Stellar Soroban Rust WASM runtimes. Defining a unified supply cap, metadata schema, and event emission standard ensures seamless compatibility across 100M+ Pioneer accounts.

## Specification

### Core Interface

Every PiRC-1 compliant token contract MUST implement the following interface:

- `name() -> String`
- `symbol() -> String`
- `decimals() -> u32`
- `total_supply() -> i128`
- `balance_of(owner: Address) -> i128`
- `transfer(from: Address, to: Address, amount: i128) -> bool`
- `approve(owner: Address, spender: Address, amount: i128) -> bool`
- `transfer_from(spender: Address, from: Address, to: Address, amount: i128) -> bool`

### Max Supply

- `max_supply` MUST be explicitly defined at contract initialization and enforced on every mint operation.
- Example ceiling: `100B Pi` (`100_000_000_000 * 10^decimals`).

### Metadata

Every PiRC-1 token MUST expose structured metadata containing:

- `logo`: Verified HTTPS or IPFS URI to the token emblem.
- `description`: Concise human-readable description of token utility.
- `website`: Official project domain URL.

### Events & Authentication

- All transfers MUST emit a `Transfer` event including `from`, `to`, `amount`, and `tx_hash`.
- Token operations MUST be Pi Auth compatible, verifying Pioneer ownership via Pi Network identity signatures and Soroban `require_auth()`.

## Rationale

Mirroring established Soroban fungible semantics while requiring explicit `max_supply`, rich metadata, `Transfer` event transaction hashes, and Pi Auth compatibility eliminates ambiguity for wallets and block explorers.

## Reference Implementation

```rust
// PiRC-1 Fungible Token Trait Summary (Stellar Soroban Rust WASM)
pub trait PiRC1Token {
    fn name(env: Env) -> String;
    fn symbol(env: Env) -> String;
    fn decimals(env: Env) -> u32;
    fn total_supply(env: Env) -> i128;
    fn balance_of(env: Env, owner: Address) -> i128;
    fn transfer(env: Env, from: Address, to: Address, amount: i128) -> bool;
    fn approve(env: Env, owner: Address, spender: Address, amount: i128) -> bool;
    fn transfer_from(env: Env, spender: Address, from: Address, to: Address, amount: i128) -> bool;
}
```

## Security Considerations

- All state-changing functions MUST enforce `require_auth()` on the authorizing address (`from` or `owner`/`spender`).
- Arithmetic MUST use checked integer math so `total_supply` can never exceed `max_supply` or underflow balances.
- Allowance checks MUST deduct spent allowance atomically before completing `transfer_from`.

## Copyright

Copyright (c) 2026 KOSASIH. Released under the MIT License.
