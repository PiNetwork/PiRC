## 3. Data Types

### 3.1 BnplPlan

| Field | Type | Description |
| --- | --- | --- |
| `plan_id` | `u64` | Auto-incremented unique identifier |
| `merchant` | `Address` | Seller receiving settlements |
| `buyer` | `Address` | Buyer whose allowance funds pulls |
| `guarantor` | `Option<Address>` | Optional first-loss guarantor anchor |
| `total_value_micro` | `i128` | Financed value in micro-USD at origination |
| `tranche_count` | `u32` | Number of installments (1–60) |
| `paid_count` | `u32` | Tranches settled (first pulls at open) |
| `missed_count` | `u32` | Failed attempts inside grace windows |
| `reference_price_micro` | `i128` | Origination USD-per-Pi price, micro units |
| `band_bps` | `u32` | Collar half-width in basis points (2000 = ±20%) |
| `period_secs` | `u64` | Seconds between tranches |
| `grace_secs` | `u64` | Retry window before evidenced default |
| `next_due_ts` | `u64` | Next settlement time (advances by exactly `period_secs`) |
| `status` | `PlanStatus` | Active / Completed / Defaulted / Cancelled |
| `created_at` | `u64` | Ledger timestamp at origination |

Tranche values split deterministically: base share for all tranches, +1
micro-USD to the first `remainder` tranches.

### 3.2 PlanStatus

| Variant | Meaning |
| --- | --- |
| `Active` | Settling on schedule (or in grace) |
| `Completed` | All tranches settled |
| `Defaulted` | A due tranche remained unpaid past grace — evidenced on-chain |
| `Cancelled` | Buyer cancelled future pulls |

### 3.3 ProcessOutcome

| Field | Type | Description |
| --- | --- | --- |
| `plan_id` | `u64` | Plan addressed |
| `charged` | `bool` | Whether funds moved on this call |
| `defaulted` | `bool` | Whether this call marked evidenced default |
| `pi_due` | `i128` | Buyer Pi amount at the effective (clamped) price |
| `merchant_pi` | `i128` | Pi transferred to merchant for this tranche |
| `reserve_draw_pi` | `i128` | Pi drawn from reserve to merchant |
| `surplus_pi` | `i128` | Pi transferred to reserve from moon surplus |
| `residual_value_micro` | `i128` | Guaranteed-floor shortfall beyond reserve (reported) |
| `paid_count` | `u32` | Tranches settled after this call |
| `status` | `PlanStatus` | Plan status after this call |

### 3.4 BatchResult

| Field | Type | Description |
| --- | --- | --- |
| `charged` | `u32` | Plans successfully charged |
| `failed` | `u32` | Plans that errored or evidenced default |
| `skipped` | `u32` | Plans not yet due or already closed |
| `total` | `u32` | Plans addressed |

Next: [`4-error-codes`](4-error-codes.md)
