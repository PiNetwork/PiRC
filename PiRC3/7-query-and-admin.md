## 7. Query and Admin Methods

### 7.1 Queries

| Method | Returns | Description |
| --- | --- | --- |
| `get_plan(plan_id)` | `BnplPlan` | Full plan record (errors `PlanNotFound`) |
| `get_merchant_plans(merchant)` | `Vec<u64>` | Plan ids indexed by merchant |
| `get_buyer_plans(buyer)` | `Vec<u64>` | Plan ids indexed by buyer |
| `get_reserve()` | `Option<Address>` | Configured Volatility Reserve |
| `get_oracle()` | `Option<Address>` | Configured price oracle, if any |

### 7.2 Admin

| Method | Auth | Description |
| --- | --- | --- |
| `set_reserve(reserve)` | admin | Rotate the Volatility Reserve address |
| `set_oracle(oracle)` | admin | Configure or clear (`None`) the trusted price poster |

Admin rotation emits `reserve` / `oracle` events so reserve changes are
never silent.

### 7.3 Events

| Topic | Payload | Meaning |
| --- | --- | --- |
| `approve` | (from, amount, expiration, token) | Allowance granted to this contract |
| `plan_open` | BnplPlan | Plan created, first tranche pulled |
| `charge` | (buyer, plan_id, pi_due, merchant_pi, draw_pi, surplus_pi) | Tranche settled |
| `chg_fail` | (buyer, plan_id, missed_count) | Attempt failed inside grace |
| `plan_def` | (buyer, plan_id, pi_due) | Evidenced default past grace |
| `plan_done` | plan_id | Final tranche settled |
| `cancel` | (buyer, plan_id) | Buyer cancelled future pulls |
| `reserve` | reserve address | Reserve rotated |
| `oracle` | Option<Address> | Oracle configured or cleared |

### 7.4 Setup guide (integrators)

1. Deploy with admin + Pi token (native asset SAC) addresses.
2. Admin calls `set_reserve` with the reserve wallet; the reserve
   approves this contract for its top-up budget.
3. Optionally `set_oracle` with the price-posting address.
4. At checkout, buyer + merchant call `open_plan` (buyer auth) with the
   agreed value, tranches, reference price, band, period and grace.
5. Keepers (or the oracle) call `process_plan`/`process_plans` at each due
   time with the current spot price; merchants watch `charge` events,
   buyers watch `plan_def`/`cancel` risk on their own plans.
6. Index events off-chain for receipts, passports and partner settlement;
   the chain record is the evidence, the indexer is a convenience.

Back to [`ReadMe`](ReadMe.md)
