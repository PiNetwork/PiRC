# PiRC-17: Pi Metaverse Identity & Asset Standard

- **PiRC Number**: 17
- **Title**: Pi Metaverse Identity & Asset Standard
- **Author**: KOSASIH
- **Status**: Draft
- **Created**: 2026-11-30
- **Updated**: 2026-11-30
- **Category**: Standards Track (Metaverse & NFTs)

## Abstract

Standard for Avatar, Identity, and Assets in the Pi Metaverse so an asset purchased in one virtual world can be used across other worlds.

## Motivation

Virtual worlds become walled gardens when avatars, wearables, vehicles, and land parcels are locked inside proprietary engines. Binding avatars to `did:pi:username` and standardizing portable GLB NFTs ensures true Pioneer digital ownership across any compatible Pi Metaverse world.

## Specification

### 1. Avatar Standard

- Every Avatar MUST link to the Pioneer's decentralized identifier `did:pi:username`.
- Canonical Avatar metadata JSON:

```json
{
  "model_url": "https://cdn.pi/avatars/pioneer.glb",
  "skin": "obsidian_gold",
  "outfit": "quantum_blazer",
  "accessories": ["pi_visor", "guardian_badge"],
  "level": 12
}
```

### 2. Asset Standard & Portability

- Every Metaverse Asset MUST be minted as an on-chain NFT on Pi.
- Supported Asset Types: `Land`, `Building`, `Clothing`, `Vehicle`, `Tool`.
- Canonical Asset metadata: `{name, world, rarity, owner, transferable: true}`.
- **Cross-World Portability**: Any asset purchased in World A MUST be viewable and usable in World B whenever World B supports that asset type.
- **3D Asset Format**: Portable 3D meshes MUST use the open **`GLB`** (`glTF 2.0` binary) standard.

### 3. Virtual Land Parcels

- Land parcels are indexed by coordinates `{world_id, x, y, size}`.
- Ownership is represented as a transferable NFT that MAY be rented out or sold directly in Pi.

### 4. Contract Functions

- `create_avatar(user, pi_did, model_url, skin, outfit, accessories, level)`
- `mint_metaverse_asset(owner, name, world, asset_type, rarity, model_url, transferable)`
- `transfer_asset(owner, asset_id, new_owner)`
- `rent_land(land_id, renter, duration)`

## Rationale

Mandating `GLB` asset geometry and `did:pi:username` identity binding allows independent world builders to render each other's items without bespoke asset conversions.

## Reference Implementation

Rust Soroban implementation located at [`contracts/metaverse/lib.rs`](contracts/metaverse/lib.rs).

## Security Considerations

- `transfer_asset` MUST verify `owner.require_auth()` and reject transfers when `transferable == false`.
- Land rentals MUST enforce deterministic expiration timestamps so underlying NFT ownership always reverts cleanly to the landlord.

## Copyright

Copyright (c) 2026 KOSASIH (`https://github.com/KOSASIH/PiRC`). Forked from `https://github.com/PiNetwork/PiRC`. Original `LICENSE` (PiOS License) retained.
