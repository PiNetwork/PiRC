## 5. Plan Lifecycle

### 5.1 Origination — `open_plan`

Inputs: merchant, buyer, optional guarantor, total value (micro-USD),
tranche count, reference price (micro-USD per Pi), band (bps), period
(seconds), grace (seconds). Buyer auth is required.

1. Validate amounts, tranche count (1–60), price > 0, band (1–9000 bps),
   period > 0, buyer ≠ merchant, guarantor ≠ buyer.
2. Compute maximum Pi exposure: every tranche priced at the band floor
   `P0·(1−band)`, summed. The buyer approves exactly that amount to this
   contract, with a bucket-rounded allowance expiration (the same
   simulate/execute stability technique as PiRC2).
3. Pull the first tranche at the reference price
   (`ceil(value₀ · 10⁷ / P0)` stroops) buyer → merchant.
4. Persist the plan (`paid_count = 1`, `next_due_ts = now + period`),
   index it under merchant and buyer, emit `plan_open`.
   A single-tranche plan completes immediately.

Consequence: at no point is exposure unsecured beyond the band floor —
the allowance itself is the buyer's maximum obligation, fixed at signing.

### 5.2 Settlement — `process_plan` / `process_plans`

Any caller (or only the configured oracle, when set) settles due plans at
a supplied spot price. See [`6-settlement-collar`](6-settlement-collar.md)
for the arithmetic. Scheduling is drift-free: `next_due_ts` advances by
exactly `period_secs` from its previous value, never from wall-clock now.

### 5.3 Missed charges and evidenced default

- Inside grace: the miss is counted and emitted (`chg_fail`); the plan
  stays `Active` and retryable at the same due time.
- Past grace: the plan becomes `Defaulted` (`plan_def` event). This is
  the on-chain moment where "evaded" becomes "evidenced": the remaining
  exposure, the guarantor anchor, and the reserve position are all
  readable from storage by any verifier, forever (TTL permitting).

### 5.4 Cancellation

The buyer may cancel future pulls at any time (`cancel` event). Settled
tranches stand. Cancellation is the buyer's right under Stellar allowance
semantics; the contract's job is to make its consequences immediate and
legible, not to trap funds.

Next: [`6-settlement-collar`](6-settlement-collar.md)
