## 6. Settlement Collar

### 6.1 Definitions

For tranche value `V` (micro-USD), reference price `P0`, band `b` (bps),
spot price `P` (all micro-USD per Pi unless noted):

- Floor price `F = P0·(10000−b)/10000`, cap price `C = P0·(10000+b)/10000`
- Effective price `E = clamp(P, F, C)`
- Buyer due: `pi_due = ceil(V · 10⁷ / E)` stroops
- Spot value received: `S = floor(pi_due · P / 10⁷)` micro-USD
- Guaranteed floor: `G = floor(V · (10000−b) / 10000)` micro-USD

### 6.2 Zones

| Zone | Merchant receives | Reserve | Buyer Pi |
| --- | --- | --- | --- |
| Inside band (`F ≤ P ≤ C`) | `pi_due` at spot (≈ `V`) | untouched | floats with price |
| Crash (`P < F`) | `pi_due` + top-up to `G` | draws `ceil((G−S)·10⁷/P)` bounded by balance & allowance | capped at `ceil(V/F)` — known at signing |
| Moon (`P > C`) | exactly `V` at spot: `floor(V·10⁷/P)` | collects `pi_due − merchant_pi` surplus | capped benefit at `ceil(V/C)` |

Residual beyond the reserve (`G − S − drawn_value > 0`) is returned as
`residual_value_micro` in the outcome. It is never hidden and never
converted into a silent merchant loss without a number attached.

### 6.3 Worked examples (V = $100, P0 = $1.00, band = 20%)

| Spot | Buyer pays | Merchant gets | Reserve |
| --- | --- | --- | --- |
| $1.00 | 100 Pi | $100.00 | — |
| $0.90 | 111.1111112 Pi | $100.00 | — |
| $0.05 | 125 Pi (cap) | $80.00 floor ($6.25 spot + $73.75 top-up) | −$73.75 |
| $10.00 | 83.3333334 Pi (cap) | $100.00 exact | +$733.33 surplus value |

### 6.4 Reserve funding and origination policy

The reserve is an address configured by the admin; it pre-approves this
contract for top-up draws. It is funded by the surrounding system
(e.g. a fixed share of origination fees) plus moon surpluses collected
here. Because a systemic near-total collapse cannot be insured by any
fee-funded reserve, the surrounding system is expected to pause new
originations when the reserve ratio against open value falls below its
policy threshold — the contract's job is to make that ratio and every
draw legible, not to promise the impossible.

### 6.5 Price input trust

`process_plan` takes the spot price as a parameter. When an oracle is
configured, only its auth is accepted. Unconfigured deployments accept
any caller — damage from a manipulated price is bounded by the band:
amounts freeze at band edges, the merchant is never paid more than `V`
plus draws from the reserve's own balance, and the reserve never pays
beyond its balance and allowance.

Next: [`7-query-and-admin`](7-query-and-admin.md)
