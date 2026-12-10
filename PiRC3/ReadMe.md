# PiRC3: Buy Now, Pay Later (BNPL) Escrow Contract API (Pi Request for Comment)

This document specifies the BNPL Escrow Contract API — a Soroban smart contract that runs value-denominated installment plans settled in Pi only. Obligations are recorded in USD-equivalent micro-units against an origination reference price; each tranche settles in Pi at an effective price clamped inside a symmetric collar band around that reference. A fee-funded Volatility Reserve floors merchant payouts in crashes and collects moon surpluses in rallies, so volatility is allocated by formula instead of dumped on one party. The design builds directly on the PiRC2 subscription contract's allowance/pull-payment model.

Community feedback is welcome. Pioneers are encouraged to review, comment, and share specific suggestions through GitHub Issues, discussions, or Pull Requests.

## Table of contents

  - [`1-introduction`](1-introduction.md) **(start here)**
  - [`2-overview`](2-overview.md)
  - [`3-data-types`](3-data-types.md)
  - [`4-error-codes`](4-error-codes.md)
  - [`5-plan-lifecycle`](5-plan-lifecycle.md)
  - [`6-settlement-collar`](6-settlement-collar.md)
  - [`7-query-and-admin`](7-query-and-admin.md)
