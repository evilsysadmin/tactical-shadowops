# Enemy RPG profiles

Initial catalog: patrol (1), security (2), specialist (3), veteran (4). Encounter level is a profile classification; the player remains XP-based without levels. Spawned enemies own independent inventories. Body search transfers the equipment that was present, plus available consumables under the existing carrying rules; legacy saves retain the original inventory contract. Recovered equipment is recorded once for extraction, not minted from an enemy rank on search.

The first slice intentionally keeps the existing enemy simulation balance: attributes are profile metadata, not yet active modifiers, and enemy ammunition expenditure is not simulated. Follow-up slices will connect stats and actual equipment to the game engine, then add hidden condition, in-mission equipment selection, and partial loot transfer. No real-world equipment specifications or behavior are represented.
