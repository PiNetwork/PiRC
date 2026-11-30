# PiRC-9: Global Remittance & CBDC Standard

- **PiRC Number**: PiRC-9
- **Title**: Global Remittance & CBDC Standard
- **Author**: KOSASIH
- **Status**: Review
- **Created Date**: 2026-04-18

## Abstract
PiRC-9 specifies sovereign-grade rails for Central Bank Digital Currencies (CBDC) issued on Pi Network, transparent humanitarian aid distribution, automated tax collection, and instant cross-border remittance settlement (0.5 Pi flat fee).

## Motivation
Cross-border corridors (Egypt, Nigeria, Philippines, Indonesia, UAE, USA) suffer high remittance fees and slow settlement. PiRC-9 delivers instant settlement and auditable public-sector flows.

## Specification
- `send_remittance(env, sender, corridor, recipient, amount_pi) -> u64` (flat `0.5 Pi` fee)
- `issue_cbdc(env, sovereign_authority, country_code, supply_pi)`
- `distribute_aid(env, authority, program_id, recipient, amount_pi)`
- `collect_tax(env, taxpayer, treasury, amount_pi, period)`

## Rationale
Separating sovereign issuance privileges from retail remittance channels enables governments to adopt Pi rails without compromising Pioneer self-custody.

## Reference Implementation
See `contracts/pirc9_cbdc_remittance/src/lib.rs`.

## Security Considerations
Sovereign CBDC minting and aid disbursement require multi-sig government/authority registration verified by Pi Core compliance rules.
