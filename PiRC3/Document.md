# PiRC3 Stablecoin Mechanism — Design Draft

> Status: conceptual design draft. Not a security audit, financial product disclosure, or legal document. Replace placeholder values with your project's actual parameters and have this reviewed by someone with relevant legal/financial/security expertise before any real deployment.

## 1. Purpose

This document describes a proposed mechanism for a stablecoin component inside the PiRC3 project: how value enters the system, how the peg is maintained, how minting/redemption works, and what data the system needs to track for transparency and auditability.

## 2. High-level flow

1. **Collateral/reserve intake** — assets (fiat, crypto, or another reserve asset defined by the project) are deposited into a reserve account or smart contract.
2. **Minting** — new stablecoin units are issued only against verified reserve deposits, at a defined collateralization ratio.
3. **Circulation** — minted units circulate and can be used within the PiRC3 ecosystem or transferred per the project's rules.
4. **Redemption** — holders can redeem stablecoin units for a proportional share of the underlying reserve, subject to redemption rules (fees, cooldown, limits).
5. **Peg monitoring** — an ongoing process compares the stablecoin's market price to its target peg and reports/triggers rebalancing actions if deviation exceeds a threshold.

## 3. Core parameters (fill in before use)

| Parameter | Description | Placeholder |
|---|---|---|
| Peg target | What 1 unit is meant to track (e.g. 1 USD) | TBD |
| Collateralization ratio | Reserve value ÷ circulating supply, minimum | TBD (e.g. 100–150%) |
| Reserve asset(s) | What backs the coin | TBD |
| Mint authority | Who/what can mint | TBD |
| Redemption window | Time/fee rules for redeeming | TBD |
| Peg deviation threshold | % drift that triggers action | TBD |
| Audit frequency | How often reserves are verified/reported | TBD |

## 4. Data to track (maps to the data layer in the system diagram)

- Reserve ledger: asset type, amount, custody location, last verified date
- Circulating supply: total minted, total redeemed, net outstanding
- Mint/redeem transaction log: timestamp, amount, counterparty, reserve movement
- Peg price history: observed market price vs. target, sampled at a fixed interval
- Audit trail: who approved each mint/redemption, and the reserve snapshot at that time

## 5. Risk considerations to address before launch

- **Reserve risk** — what happens if reserve assets lose value or become illiquid.
- **Counterparty/custody risk** — who holds the reserve and what controls exist over it.
- **Peg stability** — what mechanism (arbitrage incentive, algorithmic adjustment, reserve buffer) actually defends the peg under stress.
- **Regulatory status** — stablecoins are regulated in many jurisdictions; this draft does not constitute legal guidance on whether/how this design is compliant.
- **Smart contract / code security** — any minting or reserve-custody code should go through independent security review before handling real funds.

## 6. Open questions for the project team

- What asset(s) back the stablecoin, and who custodies them?
- Is minting permissioned (a defined authority) or algorithmic?
- What's the redemption SLA, and are there fees or limits?
- How will reserve proof (e.g. attestations, on-chain proofs) be published to users?

## 7. Roadmap

This section tracks what actually exists in the repo today versus what's
still ahead, so it doesn't drift from the code the way design docs often
do. "Done" below means implemented and exercised (by hand or by an
automated test) in this repo, not reviewed or production-ready — see
§5 and the README's "Before using this for anything real" checklist for
what still stands between here and handling real funds.

### Done

- [x] **Allocation engine** (`service/allocationEngine.js`) — pool sizing
      from a config, an effective-price curve, tiered participant
      allocation with per-tier discounts and caps.
- [x] **Stablecoin mechanism** (`service/stablecoinMechanism.js`) —
      reserve ledger (deposits), mint/redeem against a minimum
      collateralization ratio, peg-deviation checks, full audit trail.
- [x] **Node/Express REST API** (`app/`, `Api/routes`+`controllers`) —
      allocation and stablecoin-instance endpoints over HTTP.
- [x] **Python/Flask REST API** (`Api/init.py`+`health.py`+`exchange.py`) —
      a second, independent API over the off-chain exchange log
      (`exchange_swaps` / `exchange_liquidity_events`).
- [x] **Database layer in three languages** (`database/` for Node +
      Python, `src/database/` for TypeScript) — all three read and write
      the same sqlite file and the same `exchange_schema.sql`, plus a
      JSON Schema (`database/allocation-schema.json`) for allocation
      configs.
- [x] **Rounding + leave-one-out validation utility** (`rounding/` for
      Node + Python, `src/rounding/` for TypeScript) — a shared rounding
      precision and a genuine leave-one-out sanity check on it, numerically
      identical across all three implementations.
- [x] **Automated tests** — Jest + Supertest for the Node API and the
      Node database module (`tests/`), pytest for the Flask API and the
      Python database module (`tests_py/`).
- [x] **One-command setup** (`scripts/install.sh`, `npm run setup`) —
      installs both the Node and Python dependencies and applies the
      shared schema.

### Near-term

- [ ] **Wire `database/repository.js` to real persistence.** It's
      currently process-memory only (see the note on it in the README) —
      the sqlite file already exists and is used elsewhere in the repo,
      it just isn't connected to the allocation/stablecoin repository yet.
- [ ] **Replace hand-rolled config validation with real JSON Schema
      validation** (e.g. `ajv`) against `database/allocation-schema.json`,
      instead of the ad hoc checks in `allocationEngine.js`.
- [ ] **Authentication/authorization on both APIs.** Neither the Node
      routes nor the Flask blueprints have any right now, and the
      mint/redeem/deposit/swap-recording endpoints shouldn't be open to
      anyone who can reach the server.
- [ ] **Extend automated tests to `src/database`, `src/rounding`
      (TypeScript), and the `rounding/` CLI** — currently only exercised
      by hand.
- [ ] **CI** to run the Node and Python test suites (and the TypeScript
      typecheck) on every change, rather than by hand as in this
      conversation.
- [ ] **Replace every placeholder parameter** in §3 (peg target,
      collateralization ratio, reserve asset, fees, custodian) with real,
      deliberately-chosen values.

### Later / exploratory

- [ ] **Independent security review** of the mint/redeem/reserve logic
      before any of this touches real funds (see §5).
- [ ] **Confirm regulatory status** of operating a stablecoin in whatever
      jurisdiction(s) this is meant to run in (see §5 and §6).
- [ ] **Reserve attestation / proof-of-reserve publishing** — how the
      audit trail this system already tracks gets published to users in
      a verifiable way (ties into the open question in §6).
- [ ] **Rate limiting and basic observability** (structured logs, metrics)
      on both HTTP APIs.
- [ ] **On-chain integration**, if/when this moves beyond an off-chain
      exchange log — reconciling `exchange_swaps`/`exchange_liquidity_events`
      against actual on-chain events rather than hand-recorded ones.

---
*This draft intentionally leaves financial/legal specifics as placeholders — those decisions carry real risk and should be made deliberately by the project team, ideally with outside review, not filled in generically.*
