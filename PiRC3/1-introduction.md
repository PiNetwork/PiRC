## 1. Introduction

### 1.1 Motivation

Pi apps, merchants, malls, companies and Web2/Web3 services that accept Pi need a way to sell goods and services for installments **denominated and settled in Pi**, without any party silently absorbing the price volatility of a young asset. A $100 purchase is 100 Pi at $1/Pi, 2,000 Pi at $0.05/Pi, or 10 Pi at $10/Pi. Fixed-Pi installments sacrifice the merchant in a crash; fixed-value installments sacrifice the buyer (in Pi terms) in a crash. Neither is acceptable as ecosystem infrastructure.

The BNPL Escrow Contract resolves this with three mechanisms, all computed on-chain from recorded inputs:

1. **A symmetric price collar.** Obligations are recorded in value (micro-USD) against an origination reference price `P0`. Each tranche settles at the spot price clamped to `[P0·(1−band), P0·(1+band)]`. Inside the band, Pi amounts float and both parties are whole in value terms. Beyond the band, Pi amounts freeze at the edge — exposures are known at signing.
2. **A Volatility Reserve.** Crash-side shortfalls below the guaranteed floor `(1−band)` of tranche value are topped up from a reserve address that pre-approves this contract; moon-side surplus above tranche value flows *into* the reserve. The reserve is therefore countercyclical by construction, and is funded by a share of origination fees collected by the surrounding system.
3. **Evidenced default, never silent loss.** Missed charges retry inside a grace window and become an on-chain `Defaulted` state (with events) past grace. Absence of evidence is never treated as default by the surrounding evidence layer.

### 1.2 Relationship to PiRC2

PiRC3 is a sibling, not a replacement: it reuses the subscription contract's allowance pre-approval, keeper-processed pull payments with per-item failure isolation, no-drift scheduling, persistent storage with TTL management, and event conventions. Where subscriptions model *recurring access*, BNPL plans model *financed purchases with a terminal state*.

### 1.3 Scope and non-goals

- The contract settles in a single Stellar asset (the Pi native asset token configured at deployment). How a merchant converts those proceeds afterwards is entirely off-contract and off-platform.
- Lending licensing, underwriting policy, and consumer-credit regulation remain off-chain responsibilities of the partners operating plans on top of this rail. This specification defines settlement mechanics and evidence, not a lending license.
- No price oracle is mandated by this RFC. The spot price is submitted per settlement call; when an oracle address is configured, only its auth is accepted. Band clamping bounds the damage any single price input can do.

Next: [`2-overview`](2-overview.md)
