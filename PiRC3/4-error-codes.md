## 4. Error Codes

| Code | Name | Meaning |
| --- | --- | --- |
| 1 | `InvalidAmount` | Total financed value ≤ 0 |
| 2 | `InvalidTranches` | Tranche count outside 1–60 |
| 3 | `InvalidPrice` | Reference or spot price ≤ 0, or band floor degenerates |
| 4 | `InvalidBand` | Band outside 1–9000 bps |
| 5 | `PlanNotFound` | Unknown plan id |
| 6 | `Unauthorized` | Caller is not the required party |
| 7 | `PlanClosed` | Reserved for closed-plan operations |
| 8 | `SameParty` | Buyer equals merchant |
| 9 | `TimestampOverflow` | Schedule arithmetic overflow (fails before funds move) |
| 10 | `InvalidPeriod` | Period is zero |
| 11 | `GuarantorIsBuyer` | Guarantor equals buyer |

Design note: settlement-time failures (insufficient allowance/balance,
not-yet-due, already-closed) are **not** errors. They are outcomes —
recorded per plan, isolated per batch — mirroring the subscription
contract's graceful failure isolation, so one delinquent plan never
reverts a keeper's whole batch.

Next: [`5-plan-lifecycle`](5-plan-lifecycle.md)
