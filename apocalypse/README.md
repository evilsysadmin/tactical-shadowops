# Matthias: Apocalypse
ShadowOps experimental fork of Tactical, inspired by classic post-apocalyptic RPGs (ATOM RPG, Fallout). Original setting, text and assets; no copied game content.

## Run the first playable slice
From the repository root: `npm ci`, then `npm run dev`, open the Vite URL at `/apocalypse/`. Tests: `node --test apocalypse/world.test.js`. This is a separate development entry, not included in the existing production Vite build.

Chapter I: explore the shelter, recover supplies, repair the generator, talk and barter with a trader, then leave for Colony 17. Actions advance survival needs; all progress is local to the separate Apocalypse storage key. New game resets only that key. The grid is a placeholder for a later isometric renderer.

## Architecture / next slices
- Reuses Tactical's actual geometry and navigation modules. Rules are isolated and testable. No changes to Tactical entry, saves, assets, deployment or CI.
- Next: connect Tactical's existing turn combat, actor rendering and inventory through adapters; avoid duplicating combat or item identities. Add real combat/encounter transition, then character attributes and branching quests.
- After that: persistent companions, factions, wasteland travel and economy. Start with one authored settlement, not a huge procedural map.
- This branch must never merge into Tactical main. When the standalone repository is created, transfer this branch as its starting history. Before publishing, replace inherited app identity, save namespace, CI and deploy workflows (including any repository-specific secrets, cloud-save endpoints and Infra triggers). Audit shared R2 assets and use independent production storage. Keep Tactical's source history/licensing and any required attributions.
- No browser or deploy validation has been claimed for this initial experiment.
