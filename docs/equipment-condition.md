# Persistent equipment condition — implementation contract

This is fictional game durability, not real equipment data. The current wallet owns quantities per catalog model. The first two slices provide a bounded unit-identity ledger, persist it in the existing wallet, reconcile it with stock transactions, and show individual condition in squad stock. Legacy stock starts at 100. Slot assignments still use model IDs; live wear and individual sales remain disabled until serial-level assignments exist.

## Integration order

1. Migrate legacy stock once at 100 condition, preserving exact quantities. Keep each unit's serial stable across assignments. Reject inconsistent ledgers rather than silently restoring damaged units. A new roster member must not create free replacement equipment.
2. Integrate purchases, sales, recovered loot and unit assignments into the same wallet transaction. Never sell an assigned serial or let two slots claim one serial. A sale and a later purchase must not resurrect the old identity.
3. Persist condition changes in the active mission snapshot and commit them exactly once to the wallet, including failed/abandoned missions. A reload, accessory change or swap must not reset condition. No new wear for simply opening the UI.
4. Introduce abstract game malfunction events at low condition, with a clear UI state and a generic recovery action. Use deterministic saved simulation randomness so preview/reload cannot reroll an event. Balance values are intentionally undecided.
5. NEXO maintenance: show individual condition, quote and explicitly confirm repairs in credits. Charge and restore condition in one atomic transaction. Keep maintenance separate from XP and character injuries.

Acceptance: identical models can have different conditions; legacy saves preserve inventory; changing slots retains wear; a damaged unit cannot become new through reload; invalid stock cannot duplicate items; failed storage writes cannot debit or repair. No real-world reliability claims.

## Identification service

Identification is a flat 25 CR per recovered weapon serial, irrespective of hidden model, value or condition. The one exception is unmarked street hierro, which is recognisable on sight and appraised for 10 CR; that lower fee reveals nothing beyond the visible «Hierro» label. Maintenance costs 2 CR per restored point, 1 CR for hierro. It reveals the existing characteristics without repairing or rerolling them. Quotes at an obsolete price are rejected; insufficient funds and failed persistence cannot charge or identify a unit.
