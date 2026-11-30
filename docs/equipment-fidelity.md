# Equipment identity and art fidelity

The requested direction is real manufacturers and real model names for equipment, not invented brands presented as real.

* Stable internal IDs and existing save identities are preserved.
* Use the reference catalog in `src/equipmentReferences.js` for identification and artwork. A family-level entry is not a verified exact variant; choose and document a variant before creating a variant-specific sprite.
* New catalog entries should have a source from the manufacturer or another reliable historical reference. Do not copy marketing claims or assume all members of a family share specifications.
* Game damage, noise radius, AP, range in tiles, prices in credits and capacity balancing remain explicit gameplay abstractions. Do not label them manufacturer specifications.
* Accessory references are artwork candidates only. A named model does not imply it is compatible with every weapon; keep the existing abstract accessory categories until variant-specific game eligibility and artwork are designed.
* Extend this approach to clothing, medical equipment, lights, electronics and other articles. Original artwork should be based on verified visual references; do not imply endorsement or ship unlicensed manufacturer artwork.

The reference catalog is independent of the simulation and the wallet. Its source URLs are development documentation, not in-game shopping links.
