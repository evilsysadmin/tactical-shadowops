# Enemy RPG profiles

Initial catalog: patrol (1), security (2), specialist (3), veteran (4). Encounter level is a profile classification; the player remains XP-based without levels. Spawned enemies own independent inventories. Body search transfers the equipment that was present, plus available consumables under the existing carrying rules; legacy saves retain the original inventory contract. Recovered equipment is recorded once for extraction, not minted from an enemy rank on search.

The first slice intentionally keeps the existing enemy simulation balance: attributes are profile metadata, not yet active modifiers, and enemy ammunition expenditure is not simulated. Follow-up slices will connect stats and actual equipment to the game engine, then add hidden condition, in-mission equipment selection, and partial loot transfer. No real-world equipment specifications or behavior are represented.

## Encounter tiers

A squad without reputation is hired against the underworld, not professional security. `encounterTier` (src/encounterTier.js) chooses the tier when the mission is built:

- The Black Ledger campaign and its follow-up: **professional** (the original encounter, unchanged).
- Paid side work: its own `tier`. Rook's six jobs are **street**: the original warehouse, docks and audit chain, then «Cobro atrasado», «Mercancía caliente» and «Quién da el aviso» (reputation 13–14), so a squad clears about five underworld contracts before the first professional one (Helix, 15).
- An operation without a contract: **street** below 15 reputation, then professional.

Street rivals cycle matón, soldado de banda, matón, lugarteniente per guard slot; reinforcements are soldiers with a Rata-9. They carry no accessories, few rounds (4/6/8), and only the lieutenant has a medkit and a keycard (operatives can still hack locks). Matones break like a patrol after one seen casualty, soldiers after two, and a visible lieutenant steadies the gang like a veteran.

Loot is usually **hierro**: fictional street models (Cobre 9, Torque .38, Rata-9) with no markings, shown as «Hierro · Sin analizar» until identified. Hierro condition is 8–44 on matones and 20–64 on soldiers, so «Usado» at best. Two in five lieutenants carry a professional sidearm (Glock 17 or Beretta 92, 80–92) as the reward for taking him down; the rest carry the crew's best hierro (40–64). Weapons, conditions and the prize are drawn from a seed of scenario, operation code and deployment number (`encounterSeed`): a new deployment meets a differently equipped crew, while preview, reload and the saved snapshot keep the same one. NEXO never stocks or sells hierro; it buys units back as scrap through the normal condition-based valuation, without restocking its shelf. A saved snapshot keeps its guards, so existing missions are unaffected.

Balance reference (four guards, average over seeds, NEXO valuation with no shelf stock): a street crew yields about 130 CR of salvage for a new squad and 160 CR at full NEXO trust, with the lieutenant's prize in about 41 % of missions; the professional encounter yields about 630–725 CR. Street contract fees (90–300 CR) make up the difference; tune these together.

Street crews also bark like a gang (`STREET_BARKS`), and the body search names their profile, although they still use the generic guard artwork.

## Crews and individual ranks

Sites bring their own people (`SITE_CREWS` in `src/encounterTier.js`): site guards, bodyguards, soldiers and bikers. Elite tactical units stay in the campaign and the laboratory.

Each seeded rival also rolls a rank in `src/enemyRanks.js`: rookie, veteran or elite, weighted by profile level, plus up to four points either way per ability, so two people of one rank differ. The roll is stable for an encounter seed. Seed 0 (fixtures) leaves everyone average.

| Ability | Effect |
| --- | --- |
| marksmanship | hit chance of hostile shots |
| reflexes | how fast the detection meter fills |
| mobility | patrol, search and combat speed |
| nerve | health at which cover is sought; elite rivals endure one more loss |

## Civilians

`src/civilians.js` defines unarmed bystanders for the hotel, bank, consulate, docks, villa and mall, in turn missions outside the campaign. They are never a target. On seeing an operative (unless hidden or disguised), a body or another subdued civilian, or on hearing a shot, one freezes for a full squad turn, then runs to the nearest live alarm panel or guard. They can be subdued unharmed and searched: access card, pen drive (patrol routes) or, with `intelCarrier` on a contract, the evidence the client wants. Civilians cannot die, so that evidence can always be recovered.

## Company fame

`src/companyFame.js` remembers how the last five settled operations went, campaign and free ones included. Loud means not clean, with eight or more shots or three or more rivals downed without a takedown. Three loud entries make the squad known as brutes:

- Clients only offer rough contracts (`brute: true`), which also require rivals downed, and say why they called.
- After every third settled operation, or when no rough work is left, one ordinary contract appears as a second choice. Completing it cleanly wipes the two oldest loud entries.
- Helix follow-ups, a funded contract and the campaign stay available, so fame never blocks the story.

Combat zones add the `warband` crew (Miliciano, Fanático, Señor de la guerra): see `docs/combat-zones-and-market.md`.

## Giving up

In turns, right-click a rival within 4 tiles and choose «¡Al suelo!» (2 AP, needs a loaded gun and a clear view). The menu shows the odds. Site guards and thugs yield most easily; bodyguards, lieutenants, warlords, zealots and the elite detail never do. Being hurt, alone, a novice, facing a shotgun or two guns raises the odds. One attempt per rival: a refusal starts the fight. A rival who yields counts as a silent takedown, so it never makes the company look brutal.

## Habits under fire

- Bikers, fanatics and anyone with a shotgun charge: up to 1.7 tiles per enemy phase, then they shoot. They stop charging at 35 HP or less.
- On sites with site guards the general alarm no longer rings by itself when a guard confirms the squad (a camera still sets it off). One guard at a time runs for the nearest live panel; the game announces it, marks the panel, draws a line from the runner while they are in sight and counts the turns left in the top bar. Stop him, or disable the panel first.
- Bodyguards answer gunfire by going to the objective while it is still in place.
- Turn mode only.
