# Tactical ShadowOps — combat interaction and inventory direction

User direction, 2026-11-25: visible bullet flight, actual impacts and misses, death animations, weapon-dependent firing modes via contextual right-click/hover, and inventory management. Keep the field-first HUD and no reachability dots.

## Visual feedback
- Every actual shot produces a short muzzle flash and a straight, readable tracer; impacts are based on committed simulation outcomes. A missed shot must continue along its chosen ray and end on the first obstructing wall, door or prop, or leave the visible field/range. Never render a hit on the intended target when it did not receive damage.
- Add material-specific impact effects, hit reactions and a brief death transition into a persistent down sprite. No gore or invented impacts. Effects use presentation time, expire independently of paused/finished simulation and remain bounded. Reduced motion must remain usable.
- Current simulation accepts visible shots deterministically; genuine accuracy/spread/misses require the upcoming weapon model. Do not add cosmetic misses to damage-dealing shots.

## Armament and contextual attack menu
- Define weapon capabilities in data. Only display supported fire modes: single, three-round burst, automatic (bounded volley in turn mode). Start with existing single-shot behavior as compatibility baseline.
- Each mode needs real AP cost, ammunition use, damage/accuracy tradeoff, and a deterministic preview/commit contract; individual bullets produce actual outcome events. No fictitious precision or RNG rerolls from hovering.
- Left click retains current default attack. Right click on a hostile opens compact contextual firing choices (hover/focus previews costs and ammunition, explicit click commits). Right drag still pans when movement exceeds a threshold; middle drag remains camera control. Escape cancels; touch/keyboard alternatives mandatory.
- Preserve cover, line of sight, enemy turns, Overwatch and both gameplay modes. Reserve AP/ammo coherently and consume ammo only on committed shots. Real-time mode uses a bounded firing order, not unlimited ammunition.

## Inventory
- Each operative owns weapon slots, magazine and reserve ammo, and a bounded inventory; loadout changes, reloads, use and transfer are validated actions with explicit costs where appropriate.
- Small equipment/ammo indicator on operative card. Open a contextual inventory panel on demand; no permanent large dashboard. Equip/swap/reload/inspect via click or keyboard; drag/drop optional with equivalent accessible controls.
- Start with a small usable loadout, then add loot/pickups and equipment choices. No economy grind or campaign persistence until explicitly designed. Separate visual effects, weapon simulation, menu and inventory into incremental PRs with regression tests.

## Acoustic stealth and guard response
- Each committed shot has a weapon-defined noise signature, modified by equipped suppressor and firing mode. Unsuppressed shots alert nearby eligible guards within an acoustic footprint; suppressed shots are quieter, never magically silent.
- Present a brief translucent noise footprint/cone at discharge, not a permanent overlay. A directional component is a game abstraction; sound may also reach nearby guards outside the forward direction. Show the true simulated footprint, not a decorative guess.
- Use distance and map geometry/door state for attenuation. Guards who hear a shot become suspicious or investigate its source; sufficiently loud audible fire raises the alarm. No omniscient detection or automatic exact target lock through walls.
- Distinguish fired, heard, visual contact and global alarm events; preserve real-time and turn-based phase contracts. For turn-based play resolve guard movement during enemy phase.
- Replace the current unconditional compromise-on-player-shot rule only once acoustic detection and visual witnesses are tested. Test unsuppressed/suppressed, near/far, occlusion, dead guards, alarm deduplication and preview without state mutation.

## Environment and character animation roadmap
- Develop authored modular scenario families: corporate office (baseline), logistics warehouse, technical laboratory/data center, guarded facility, exterior/service yard. These must differ in topology, cover, sight lines, route choices and objectives, not merely palette.
- Preserve classic operation code 0 and existing seed semantics. New layouts get an explicit scenario identifier/version and independent seeded plans. Validate spawn, objective, extraction, navigation and initial safety against each map's actual geometry.
- Separate map definitions, material palettes, fitted prop footprints, light sources and room labels from renderer. Keep collisions and visibility authoritative; no blocking decorative prop without a matching shape. Bake static art; cap dynamic effects.
- Character animation pipeline: idle/walk/crouch, aim/recoil, hit reaction, death transition with persistent down sprite, doors/interaction/reload when those mechanics exist. Use canonical Vega/Echo assets and bounded visual-time transitions. Never alter simulation coordinates or create fake outcome events for visual polish.
- Incremental order: combat effects and death feedback; scenario descriptor extraction with classic parity; first genuinely new warehouse layout plus validation and visual checks; add environment props and additional animation frames; then laboratory/exterior variants.

## Character dossier and audio
- Give Vega and Echo individually accessible character dossiers from their portrait cards. Show actual portrait, role, current health, AP, stance, weapon and magazine/reserve, equipment slots and backpack capacity. Avoid invented statistics or permanent panels reducing the field.
- Separate a read-only dossier from validated inventory actions. Next add weapon/loadout state, then reload/equip/transfer actions, then consumables and pickups. AP costs and quantities must be previewed and authoritative in the simulation; disabled or unavailable actions explain why.
- Replace placeholder shot beeps with short original game audio triggered once per real committed shot. Distinct player/enemy signatures initially; suppressed and weapon-specific variants when the weapon model exists. Provide an accessible sound toggle, unlock audio on interaction, never replay muted/expired events or block gameplay on audio failure. Audio settings do not affect simulated acoustic detection.
