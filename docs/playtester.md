# Tactical playtester

Two complementary layers: the Playwright field smoke exercises actual UI interactions; this runner exercises the game simulation across deterministic seeds without a browser. It is not a strong or human-like player.

```sh
node scripts/playtest-run.mjs
node scripts/playtest-run.mjs --scenarios warehouse-v1 --seeds 7,23 --rounds 24 --output artifacts/playtest.json
```

The baseline policy uses normal game previews and committed actions. It only targets observed rivals, uses a simple objective/exploration policy, and cannot solve every mission or interact with every mechanic. Initial combat randomness is seeded explicitly. Each session has bounded rounds, actions and phase ticks.

JSON includes the scenario, seed, outcome, action trace, counts, health, shots and objective progress. Wins, losses and exhausted budgets are observations, not regressions. Invalid state, rejected planned actions and stuck simulation phases fail the runner. Do not infer game balance from a small sample or a weak policy.

The independent GitHub Actions workflow runs nightly (04:17 UTC), on demand and on PRs touching the harness. Reports are retained for 30 days. It does not publish or deploy anything and is not a new required branch protection check. Unit tests remain in normal CI.

Next steps: compare like-for-like policy/seed cohorts over releases, expand objective interaction coverage, and collect browser camera/UX evidence across more scenarios.

## Paired regression reports

Run `node scripts/playtest-compare.mjs baseline.json current.json` to compare identical scenario/seed cohorts and policy/limits. Schema 2 records source SHA and budgets. Lost wins and new wins are observations, not proof of balance regressions; engine errors remain failures of the runner. Older schema 1 reports are intentionally incomparable.

Nightly and manual main runs now retrieve the latest successful scheduled/manual main report using read-only Actions permissions, compare matched cohorts, publish a job summary and retain comparison JSON alongside the current report. Missing or expired baselines start a new history; incompatible cohorts are reported without balance claims. PR runs never become historical baselines.
