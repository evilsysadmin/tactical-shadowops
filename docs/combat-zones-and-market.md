# Combat zones, paired orders and the market

Fictional game balance throughout. Nothing here describes real tactics, equipment or organisations.

## Combat zones

A map with `"combatZone": true` is won by putting every rival out of action and bringing the squad back to the pickup. The dossier tile becomes an optional stash. `makeLevel` sets `state.eliminateAll` in turn mode only; a save with a different mission kind is rejected.

- The first contact still grants the usual turn of grace. After that nobody challenges the squad.
- Once the zone is loud, the two nearest idle rivals advance on the squad every round (`pressSquad`), so nobody has to comb the map for the last one.
- The squad goes as hired enforcers: these missions never enter the company's reputation as brutes (`companyFame.js`), carry no stealth requirement and are scored on clearing the zone, health and time.
- `warband` crew: one warlord (post 0 only), militia and zealots. Zealots never take cover or lose their nerve; militia hold while they can see the warlord.
- Open ground uses the `sand` floor: even daylight, no lamps, painted without the indoor atlas.

## Cover me (K)

One order for the pair (`previewCoverMe` / `coverMe`): the selected operative runs to the pointed spot and the other spends 3 AP and 3 rounds pinning the rival who matters. Nobody is hit. Pinned rivals neither reposition nor shoot straight (−35 points) in the next enemy phase. Control passes to the partner, so the pair can leapfrog. It is loud and cannot be undone.

Pointing at furniture offers the best tile behind it ("Cubrirse tras la mesa").

## Market contacts

`brokers.js` holds every contact besides Nexo. Contacts are not stored: they follow from completed contracts, and good ones come later.

| Contact | Speciality | Introduced by |
| --- | --- | --- |
| Nexo | Worn seventies and eighties iron, now and then something decent | From the start |
| La Chata | Scrap: sells and buys street guns | One Rook contract |
| Bastian | Immaculate, expensive pistols | Two Iris contracts |
| Grillo | Suppressors, optics, quiet rounds | Two Cipher contracts |
| Comandante Sable | Used SMGs, ammunition in bulk | Two cleared combat zones |

Shelves and prices derive from the last settled operation, so reopening the window changes nothing. The wallet only records what was already taken (`brokerVisits`). A test checks that no weapon can be bought from a contact and resold to anyone at a profit.

Nexo's guns are sold in the state shown on the counter (36–68 %) at a matching price (`nexoUsedUnit`).

## The bikers' den

`biker-den-v1` (contract `rook-den-strongbox`, reputation 14). Three of the eight bikers wait in the street behind a locked gate next to the exit. Being discovered gives the squad 7 rounds; taking the box unseen gives 5. The clock is always in the status bar. Opening the gate, or hurting one of them, brings them in at once.

Balance: a crude bot that shoots its way in and never takes cover or heals won 10 of 20 with 7 rounds, 5 of 20 with 6 and none with 4.
