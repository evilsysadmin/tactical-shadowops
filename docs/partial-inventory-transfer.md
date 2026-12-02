# Partial carried inventory transfers

The generic transfer planner partitions explicit, uniquely identified game objects into taken and remaining sets. Capacity is expressed in abstract game load units. Private object metadata stays with the same object and is excluded from selection previews. A rejected selection cannot change either inventory.

This is a pure planning contract, not yet a new playable loot action. The existing per-body recoveredBy field supports one carrier only. Before enabling partial pickups, migrate recovery to individual ownership records and adapt use, discard, extraction and persistence to the same identities. A source must remain accessible while it contains uncollected objects. The runtime must revalidate the plan at commit and preserve uncollected material. Keep legacy snapshots readable; do not generate missing items from a previously emptied source.
