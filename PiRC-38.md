# PiRC-38: Pi Energy Grid

- **PiRC Number**: 38
- **Title**: Pi Energy Grid
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Eternal Infrastructure / Decentralized Energy)

## Abstract

Pi as currency for solar energy trading.

## Motivation

Rooftop solar households frequently waste surplus daytime generation or receive negligible utility feed-in credits, while nearby homes and off-grid villages struggle with expensive or unreliable electricity. A decentralized peer-to-peer Energy Grid settles kilowatt-hour (kWh) trades autonomously in Pi every minute over both terrestrial fiber and `PiRC-31` satellite/mesh links.

## Specification

### 1. Autonomous Household Solar Wallet

- Every solar-equipped home registers a smart-meter **Energy Wallet** bound to its `did:pi` identity.
- Surplus kilowatt-hours (`kWh`) are automatically metered and sold peer-to-peer to neighboring households in **Pi** (`sell_energy` / `buy_energy`).

### 2. 1-Minute AI Supply/Demand Pricing

- Local grid clearing prices (`get_energy_price(region)`) are **auto-set by AI every 1 minute** from real-time regional supply, battery reserves, and demand curves—with **no manual price intervention**.

### 3. Core Interface Functions

- `sell_energy(house, amount_kwh)`
- `buy_energy(house, amount_kwh)`
- `get_energy_price(region)`
- `get_grid_stats()`

### 4. Off-Grid Village Resilience

- Designed to operate seamlessly in remote and off-grid villages via **Satellite + Mesh WiFi (`PiRC-31`)** telemetry and local microgrid settlement.

## Rationale

Automated 1-minute algorithmic pricing eliminates middleman utility markups and stabilizes local microgrids, while `PiRC-31` mesh compatibility brings clean energy markets to rural communities lacking broadband fiber.

## Reference Implementation

Integrates `PiRC-12` 60-second oracle pricing feeds, `PiRC-31` mesh relays, and `PiRC-46` Eternal Treasury clean-energy investments.

## Security Considerations

- Smart meters MUST sign kWh export/import readings with hardware-backed keys (`PiRC-22`) to prevent spoofed generation claims.
- AI 1-minute pricing MUST enforce bounded circuit-breaker caps during extreme weather grid emergencies.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
