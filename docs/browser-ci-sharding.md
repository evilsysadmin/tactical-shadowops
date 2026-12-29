# Browser CI sharding

Baseline: run 51464013703, job 159036288399 at 1374cfa: 707 s elapsed,
661 s in Browser smoke (93.5%). Simulation 12 s, build 4 s, npm install
3 s, Chromium install 1 s with the existing download caches. Parallelizing
the little steps would not materially affect wall time.

The first-pass split follows independent browser contexts:

- `field`: existing first visit, real/fixture artwork, desktop/mobile input,
  camera, resume, extraction controls, procedural map transitions.
- `maps`: generated maps opened, deployed and resumed on a page of their own.
- `stock`: existing dedicated wallet, procurement, equipment and Nexo
  transactions.
- `scenarios`: distinct loot, doorway, personnel, clinic and armory/rack.
- `contracts`: paid contracts, trips, extraction/campaign and synthetic
  Identity/account isolation.

Locally, `npm run test:browser` still executes all sections sequentially.
For diagnosis, set `TACTICAL_BROWSER_SHARD=field|maps|stock|scenarios|contracts`; any other
value fails explicitly. This is a fixed closed CI matrix, not a way to skip
checks for publication. The 1,426 direct assert calls in the baseline are
retained.

CI builds and checks the distribution once, hashes a sorted file manifest,
and lets the five runners test those exact bytes. Each verifies the digest.
The unique `validate` job remains the source-admission gate: it explicitly
requires all prerequisites successful before even downloading/rechecking the
tested distribution and uploading `tactical-staging-${GITHUB_SHA}` on main.
The release receipt is written only at that final gate, as before. Screenshot
artifacts are named by shard to avoid overwriting diagnostic evidence.
No live staging or production policy changes.

Trade-off: five runner slots during the overlapping browser jobs instead of
one; more runner setup/minutes but roughly the longest shard rather than the
sum. Measure exact successful comparable runs before making a claim about
speedup. No extra asset downloads or cache changes beyond isolated contexts
needed by the independent shards.

## Screenshot cost

A local Chromium 141 field profile on b949146 (R2 browser fallback path) ran
all assertions in 234 s; 32 optional success captures took 33.4 s. A second
run without success captures passed the same field shard in 196 s (-16%).
These are same-host observations, not a hosted Actions guarantee.

PRs, manual workflows and local runs retain full screenshots by default.
Main pushes keep every simulation/browser assertion, diagnostic captures and
Nexo readiness checks, but skip routine success screenshots. The separate
`TACTICAL_BROWSER_EVIDENCE` summary reports actual capture time/counts for
comparison. Set `TACTICAL_BROWSER_EVIDENCE=full` or `failures` locally to
choose the evidence mode; it never changes the tested shard or distribution.
