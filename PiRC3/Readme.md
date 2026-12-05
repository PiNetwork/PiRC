# PiRC3

Design-stage implementation of the PiRC3 allocation system and stablecoin
mechanism, now organized as a layered app with a REST API on top of the
original engine/mechanism logic.

> **Status: draft / design stage.** No component here has had an independent
> security audit. Do not use this to custody or move real funds, and do not
> treat the placeholder values (collateralization ratio, peg target, fees,
> etc.) as real defaults — set them deliberately and get them reviewed.

## Structure

```
.
├── app/                        # Entry point & Express bootstrap
│   ├── index.js                # `node app/index.js` — starts the HTTP server
│   └── app.js                  # Builds the Express app (routes + middleware), importable without binding a port
│
├── Api/                        # HTTP layer: routes + controllers
│   ├── routes/
│   │   ├── allocation.routes.js
│   │   └── stablecoin.routes.js
│   ├── controllers/
│   │   ├── allocation.controller.js
│   │   └── stablecoin.controller.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── init.py                   # (Python) Flask app factory/entry point — a second, smaller API
│   ├── health.py                  # (Python) GET /health
│   └── exchange.py                # (Python) /api/exchange/* — reads/writes the sqlite exchange log
│
├── service/                    # Business logic (framework-agnostic)
│   ├── allocationEngine.js      # PiRCAllocationEngine — pool sizing, price curve, participant allocation
│   ├── stablecoinMechanism.js   # ReserveLedger, StablecoinMechanism — mint/redeem/peg
│   └── pirc3_validate.py        # Independent Python sanity check on config data
│
├── database/                   # Data layer
│   ├── allocation-schema.json   # JSON Schema for allocation config
│   ├── exchange_schema.sql      # sqlite schema for the off-chain swap/liquidity log
│   ├── db.js                    # (Node) sqlite connection + run/all/get helpers
│   ├── repository.js            # (Node) sqlite-backed store for allocation configs & stablecoin instances (see note below)
│   ├── config.py                 # (Python) DB path/schema path/pragmas — same PIRC3_DB_PATH env var as db.js
│   ├── init.py                   # (Python) connection + schema setup, equivalent to db.js's getDb()
│   └── main.py                   # (Python) CLI: init / seed-swap / list-swaps / list-liquidity / stats
│
├── src/
│   ├── database/                # (TypeScript) a third entry point onto the same sqlite file
│   │   ├── index.ts              # getDb/initDb/run/all/get/close, typed row interfaces
│   │   └── config/
│   │       └── env.ts            # typed env reads — same PIRC3_DB_PATH as db.js/config.py
│   └── rounding/                # (TypeScript) piRound()/leaveOneOutRound(), typed
│       ├── index.ts
│       └── config/
│           └── env.ts            # PI_PRECISION / LOO_ERROR_TOLERANCE, same env vars as config.js/config.py
│
├── rounding/                    # Pi-themed rounding + leave-one-out validation (Node + Python)
│   ├── config.js / config.py    # PI_PRECISION = 5 (3.14159's decimal digits), LOO_ERROR_TOLERANCE
│   ├── index.js / init.py       # piRound()/pi_round(), leaveOneOutRound()/leave_one_out_round()
│   └── main.js / main.py        # CLI: round <value>, loo <v1,v2,...>, demo
│
├── Document.md                 # Design doc: stablecoin mechanism explanation and open questions
├── LICENSE.txt
├── SECURITY.md
├── tests/                       # Jest + Supertest tests for the Node side
│   ├── app.test.js               # the Express API (app/, Api/routes+controllers)
│   └── database.test.js          # database/db.js + database/repository.js directly
├── tests_py/                    # pytest tests for the Python side
│   ├── conftest.py               # isolates a throwaway sqlite file, puts Api/ on sys.path
│   ├── test_exchange_api.py      # the Flask API (Api/init.py+health.py+exchange.py)
│   └── test_database.py          # database/config.py+init.py directly, database/main.py as a CLI
│
├── scripts/
│   └── install.sh                # one-command setup for both Node.js and Python deps + db init
├── requirements.txt             # Python deps (Flask) for Api/init.py
├── requirements-dev.txt         # + pytest
├── tsconfig.json
└── package.json
```

## System overview

```
HTTP request → Api (routes/controllers) → service (engine/mechanism) → database (schema/repository) → response
```

- **app/** boots the process: builds the Express app and starts listening.
- **Api/** is the only layer that knows about HTTP — it parses requests,
  calls into `service/`, and shapes responses. No business logic lives here.
- **service/** is the original design-stage logic, unchanged in behavior:
  `PiRCAllocationEngine` (pool sizing, price curve, tiered participant
  allocation) and `StablecoinMechanism` / `ReserveLedger` (reserve intake,
  mint/redeem against a collateralization floor, peg monitoring, audit
  trail).
- **database/** holds the data layer: the JSON Schema allocation configs
  must conform to, the sqlite schema (shared by the exchange log and the
  repository below), and the repository that persists allocation configs
  and stablecoin instances.

> **Note on `database/repository.js`:** `StablecoinMechanism` and
> `PiRCAllocationEngine` (service/) are plain JS classes with no
> persistence of their own — they don't know how to save or load
> themselves. `repository.js` is what gives them that: it persists to the
> same sqlite file as the exchange log, in two tables added to
> `exchange_schema.sql` (`allocation_configs`, `stablecoin_instances`).
> Allocation configs are plain data, stored and returned as JSON.
> Stablecoin instances are objects with methods (`mint`, `redeem`, ...), so
> saving serializes an instance's state to JSON and loading reconstructs a
> live instance from it — **not** the same object reference as before
> saving. That means every write operation on a stablecoin instance
> (`addDeposit`, `mint`, `redeem`, `checkPeg`) has to re-save the instance
> afterward or the change is lost once the request ends; the controllers
> in `Api/controllers/stablecoin.controller.js` already do this, but it's
> worth knowing if you add a new endpoint that mutates an instance.

## Quick start

```bash
./scripts/install.sh --dev   # or: npm run setup -- --dev
                              # installs Node deps (npm install) + Python deps
                              # (requirements-dev.txt, so pytest is included)
                              # + applies the shared sqlite schema
npm start                    # starts the Node API on :3000 (PORT env var to override)
```

`scripts/install.sh` is a single entry point for both halves of the stack;
see `./scripts/install.sh --help` for `--node-only`, `--python-only`, and
`--no-db-init`. If you'd rather do it by hand:

```bash
npm install
pip install -r requirements-dev.txt   # or requirements.txt without the test deps
python3 database/main.py init          # applies the shared sqlite schema
npm start                 # starts the API on :3000 (PORT env var to override)
```

Or run the original standalone demos directly:
```bash
npm run demo:engine       # node service/allocationEngine.js
npm run demo:stablecoin   # node service/stablecoinMechanism.js
npm run validate          # python3 service/pirc3_validate.py --demo
```

### Database CLI (Python side)

`database/` now has a Python-side config/init/CLI, alongside the existing
Node `db.js`/`repository.js`. Both point at the same sqlite file
(`PIRC3_DB_PATH` env var, default `database/pirc3.db`) and the same
`exchange_schema.sql` — use whichever side fits the calling code.

```bash
npm run db:init                 # or: python3 database/main.py init
python3 database/main.py seed-swap \
  --tx-hash 0xabc... --log-index 0 --block-number 123 \
  --user 0xuser... --token-in 0xtoken... \
  --amount-in 1000 --amount-out 995 --exchange 0xexchange...
python3 database/main.py list-swaps --limit 10
npm run db:stats                # or: python3 database/main.py stats
```

### Python API (second, smaller API)

`Api/` now also has a small Flask API — `init.py` (app factory + entry
point), `health.py`, and `exchange.py`. It's a second, independent API
process, not a replacement for the Node one: it only covers the off-chain
exchange log (`exchange_swaps` / `exchange_liquidity_events`), nothing about
allocations or the stablecoin mechanism. It shares the same sqlite file as
`database/main.py` and `database/db.js` (same `PIRC3_DB_PATH`), so writes
from one are visible to the others immediately.

```bash
pip install -r requirements.txt
python3 Api/init.py             # dev server on :5000 (PY_API_PORT to override)
```

Endpoints (all under `/api/exchange` except `/health`):

| Method | Path                      | Body / query                                                                 |
|--------|---------------------------|-------------------------------------------------------------------------------|
| GET    | `/health`                 | —                                                                              |
| GET    | `/api/exchange/swaps`     | `?limit=20`                                                                    |
| POST   | `/api/exchange/swaps`     | `tx_hash, log_index, block_number, user_address, token_in, amount_in, amount_out, exchange_addr` |
| GET    | `/api/exchange/liquidity` | `?limit=20`                                                                    |
| POST   | `/api/exchange/liquidity` | `tx_hash, log_index, block_number, event_type ("added"\|"removed"), token_address, amount`, optional `recipient` |
| GET    | `/api/exchange/stats`     | — returns row counts for both tables                                          |

Both swap/liquidity inserts are `INSERT OR IGNORE` on `(tx_hash, log_index)`,
matching the unique constraint in `exchange_schema.sql` — re-posting the
same event returns `{"inserted": false, "reason": "duplicate (...)"}`
instead of erroring.

Since the Node API (`app/`, port 3000 by default) and this Flask API
(port 5000 by default) are separate processes, run them side by side
rather than instead of one another if you want both allocation/stablecoin
endpoints and exchange-log endpoints available over HTTP at once.

### TypeScript database module (third entry point onto the same file)

`src/database/` is a typed, synchronous (via `better-sqlite3`) way to read
and write the same sqlite file as `database/db.js` (Node/`sqlite3`, async)
and `database/init.py` (Python) — all three operate on the same
`exchange_swaps` / `exchange_liquidity_events` tables from
`database/exchange_schema.sql`, and `src/database/config/env.ts` reads the
same `PIRC3_DB_PATH` env var the other two do, defaulting to the same file
path.

```bash
npm run db:init:ts     # or: npx ts-node src/database/index.ts — applies the schema
npm run build          # tsc — compiles src/ to dist/
```

```typescript
import { initDb, run, all, get, close, ExchangeSwapRow } from './src/database';

initDb(); // opens the connection and makes sure the schema exists

run(
  `INSERT OR IGNORE INTO exchange_swaps
     (tx_hash, log_index, block_number, user_address, token_in, amount_in, amount_out, exchange_addr)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ['0x...', 0, 200, '0xuser...', '0xtoken...', '2000', '1990', '0xexchange...'],
);

const swaps = all<ExchangeSwapRow>('SELECT * FROM exchange_swaps ORDER BY id DESC LIMIT 5');
close();
```

This is a module to import, not a server — `app/` (Express) and
`Api/init.py` (Flask) are the two HTTP entry points; nothing yet exposes
`src/database` over HTTP directly.

## Rounding module

`rounding/` (Node + Python) and `src/rounding/` (TypeScript) implement two
things, each in all three languages so the numbers agree regardless of
which runtime calls them:

**`piRound(value, precision = 5)`** — standard "round half away from
zero" rounding. The default precision, 5, is a thematic choice: pi's
first five decimal digits are 1-4-1-5-9 (3.14159). This is **not** a
market price, exchange rate, or valuation for any token — it's purely how
many decimal places numeric output gets rounded to in this project's
demos. Override it with the `ROUNDING_PRECISION` env var if you want a
different number of places.

**`leaveOneOutRound(values, options)`** — a genuine leave-one-out
cross-validation check on that rounding choice. For each point in a
numeric sequence (e.g. a price curve), it predicts that point from its
neighbors (default: linear interpolation, since nearby points in a curve
are expected to be close), rounds both the actual and predicted value
with `piRound`, and reports the per-fold rounded error plus summary stats
(MAE, RMSE, max error, which folds exceeded `tolerance`). A result where
every fold stays within tolerance is evidence the chosen precision isn't
hiding real structure in the data or reporting rounding noise as if it
were signal; folds that get flagged are worth a second look — either the
data has a real discontinuity there, or the precision is too coarse for
how fast that part of the curve moves.

```bash
# Node
node rounding/main.js round 3.14159265            # -> 3.14159
node rounding/main.js loo "1.00001,1.00002,1.00004,1.00003,1.00005"
npm run round:demo                                 # LOO check against the allocation engine's own price curve

# Python
python3 rounding/main.py round 3.14159265
python3 rounding/main.py loo "1.00001,1.00002,1.00004,1.00003,1.00005"
npm run round:demo:py                              # same check against a representative price-like sequence

# TypeScript
import { piRound, leaveOneOutRound } from './src/rounding';
piRound(3.14159265);                                // 3.14159
leaveOneOutRound([1.00001, 1.00002, 1.00004, 1.00003, 1.00005]);
```

All three implementations were run side by side on the same `[1.00001,
1.00002, 1.00004, 1.00003, 1.00005]` input and produced identical
MAE/RMSE/max-error figures.

### API examples

Create an allocation config and get its pool summary:
```bash
curl -X POST localhost:3000/api/allocations \
  -H 'Content-Type: application/json' \
  -d '{
    "schemaVersion": "1.0.0",
    "allocationId": "demo-001",
    "totalSupply": 1000000,
    "tokenSplits": [
      {"category": "community", "percentage": 60},
      {"category": "team", "percentage": 20},
      {"category": "treasury", "percentage": 20}
    ],
    "piSplits": [
      {"category": "liquidity_pool", "percentage": 70},
      {"category": "reserve", "percentage": 30}
    ],
    "poolParameters": {"listingPrice": 0.1, "reserveRatio": 0.5, "swapFeeBps": 30},
    "participantTiers": [
      {"tierName": "bronze", "minScore": 0, "discountPercent": 0}
    ]
  }'
```

Create a stablecoin instance, deposit reserve, and mint:
```bash
curl -X POST localhost:3000/api/stablecoins \
  -H 'Content-Type: application/json' \
  -d '{"instanceId": "demo", "pegTarget": "1 USD", "minCollateralizationRatio": 1.2}'

curl -X POST localhost:3000/api/stablecoins/demo/deposits \
  -H 'Content-Type: application/json' \
  -d '{"asset": "USD", "amount": 120000, "custodyLocation": "placeholder-custodian"}'

curl -X POST localhost:3000/api/stablecoins/demo/mint \
  -H 'Content-Type: application/json' \
  -d '{"amount": 100000, "counterparty": "issuer", "approvedBy": "demo-admin"}'
```

## Testing

Both REST APIs, and both sides of the database layer, have an automated test
suite.

**Node (`app/`, `Api/routes`+`controllers`, `database/db.js`+`repository.js`)**
— Jest + Supertest, hitting the app in-process (no server needs to be
running):
```bash
npm install
npm test
```
`tests/app.test.js` covers: health check, 404 handling, allocation creation
(and the derived pool-parameter math), config validation, listing, the price
curve, tiered participant allocation (including the tier cap), stablecoin
creation, deposit → mint, a mint that correctly gets refused for breaching
the collateralization floor, redeem (reserve share / fee / payout math),
peg-check deviation flagging, the audit trail, and 404s on unknown ids. It
points `PIRC3_DB_PATH` at its own throwaway sqlite file (same pattern as
`database.test.js` below), since `repository.js` now actually persists.

`tests/database.test.js` covers `db.js` directly against a throwaway sqlite
file: schema application, insert via `run()`, `INSERT OR IGNORE` on a
duplicate `(tx_hash, log_index)`, `all()`/`get()`, and the unique constraint
rejecting a true duplicate insert — plus `repository.js`'s persistence:
saving/loading/upserting an allocation config (round-tripped through JSON,
so by value, not by reference), and saving a stablecoin instance, reloading
it as a live object, confirming its state survived, and confirming it can
still be transacted on (`redeem`) and re-saved. Writing this test is what
surfaced a real race condition in `db.js` (it fired off schema creation
without waiting for it, so a query issued immediately after opening a fresh
connection could run before `CREATE TABLE` finished) — `db.js` now tracks a
`schemaReady` promise and `run()`/`all()`/`get()` await it first.

**Python (`Api/init.py`+`health.py`+`exchange.py`, `database/config.py`+`init.py`+`main.py`)**
— pytest, using Flask's test client for the API and a mix of direct imports
and real CLI subprocess calls for the database layer:
```bash
pip install -r requirements-dev.txt
pytest tests_py -q        # or: npm run test:py
```
`tests_py/test_exchange_api.py` covers: health check, 404 handling, recording
and listing a swap, the duplicate-insert behavior, missing-field validation,
recording a liquidity event (with and without the optional `recipient`),
`event_type` validation, and that `/stats` reflects newly-inserted rows.
`tests_py/conftest.py` points `PIRC3_DB_PATH` at a throwaway file for the
test session (cleaned up on exit) so tests never touch your dev database,
and each test uses a freshly generated `tx_hash` so tests can't collide with
each other on the schema's unique constraint.

`tests_py/test_database.py` covers `config.py` (default paths, `as_dict()`
shape) and `init.py` (schema application, insert, duplicate `INSERT OR
IGNORE`) by loading them directly from their file path — and `main.py` by
actually invoking it as a subprocess (`init`, `stats`, `seed-swap`,
`list-swaps`), each test against its own throwaway db file under `tmp_path`.
It loads `database/config.py`/`init.py` by explicit file path rather than a
plain `import config`/`import init`, because `Api/init.py` is already on
`sys.path` for the exchange-API tests and a plain `import init` there would
silently resolve to the wrong file depending on test collection order (this
actually happened once while writing these tests, which is why the loader
appends `database/` to `sys.path` rather than inserting it at the front).

`src/database` and `src/rounding` (TypeScript), and the `rounding/` CLI, are
still only exercised by hand (see the sections above) rather than under a
test runner.

## Setup script

`scripts/install.sh` (or `npm run setup`) is a single command for both halves
of the stack: checks `node`/`npm`/`python3` are on `PATH`, runs `npm install`,
runs `pip install` (against `requirements.txt`, or `requirements-dev.txt` with
`--dev`, falling back without `--break-system-packages` on older pip), and
applies the shared sqlite schema via `database/main.py init`. Flags:
`--node-only`, `--python-only`, `--no-db-init`, `--dev`, `--help`.

## Before using this for anything real

1. Replace every placeholder value: peg target, minimum collateralization
   ratio, reserve asset, fees, custodian.
2. Swap the hand-rolled config checks in `service/allocationEngine.js` for a
   real JSON Schema validator (e.g. `ajv`) against
   `database/allocation-schema.json`.
3. Add authentication/authorization to the `Api/` layer — there is none yet
   on either the Node routes or the Flask blueprints, and `mint`/`redeem`/
   deposit/swap-recording endpoints should not be open to anyone who can
   reach the server.
4. Get an independent security review of the mint/redeem/reserve logic —
   see `SECURITY.md`.
5. Confirm the regulatory status of operating a stablecoin in your relevant
   jurisdiction(s).

## License

MIT — see `LICENSE.txt`.

## Security

See `SECURITY.md` for the disclosure policy and known risk areas. Please do
not open public issues for security vulnerabilities.
