## 2. Overview

### 2.1 Actors

| Actor | Role |
| --- | --- |
| Merchant | Sells the good/service; receives every tranche settlement |
| Buyer | Pioneer financing the purchase; pre-approves the maximum Pi exposure |
| Guarantor | Optional first-loss backstop recorded on the plan |
| Reserve | Address holding the Volatility Reserve balance; pre-approves top-up draws |
| Oracle (optional) | Trusted price poster; when set, only its auth may settle plans |
| Keeper | Anyone calling `process_plan`/`process_plans` at due times (permissionless when no oracle is set; gains nothing from the call itself) |

### 2.2 Lifecycle at a glance

```
open_plan ──► first tranche pulled at reference price ──► Active
Active ──process_plan (due, price)──► charge: buyer ──► merchant (+ reserve top-up if crashed)
                                     └─► surplus ──► reserve (if mooned)
Active ──missed inside grace───────► recorded miss, retryable
Active ──missed past grace─────────► Defaulted (evidenced, on-chain event)
Active ──all tranches settled──────► Completed
Active ──buyer cancels─────────────► Cancelled (settled tranches stand)
```

### 2.3 Settlement zones

| Zone | Spot vs band | Buyer pays (Pi) | Merchant receives (value) | Reserve |
| --- | --- | --- | --- | --- |
| Inside band | `F ≤ P ≤ C` | `ceil(V / P)` | full tranche value `V` | untouched |
| Crash | `P < F` | capped at `ceil(V / F)` — the signing-day maximum | topped up to `(1−band)·V` from reserve | pays shortfall, bounded by balance/allowance |
| Moon | `P > C` | capped benefit at `ceil(V / C)` | exactly `V` (never the windfall) | collects surplus spot value |

where `V` is the tranche value in micro-USD, `F = P0·(1−band)`,
`C = P0·(1+band)`, and all Pi amounts are integer stroops
(10^7 per Pi). Residual shortfall beyond the reserve is returned in the
outcome object — reported, never hidden.

Next: [`3-data-types`](3-data-types.md)
