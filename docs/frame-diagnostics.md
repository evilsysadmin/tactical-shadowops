# Local frame diagnostics

During a mission, inspect the current snapshot in the developer console:

```js
JSON.parse(document.querySelector('#game').dataset.frameStats || 'null')
```

Measures the elapsed monotonic time between successive scene update starts
and synchronous JavaScript time spent in the update callback (simulation,
render command submission, UI sync, etc.). It does not measure GPU execution,
compositor presentation, or actual displayed FPS. The reported FPS is
derived from mean update interval. Phaser's smoothed delta is not used.

Rolling window: up to 240 samples, publishing at most once per second
during active sampling. Mean/p95/max for intervals and update cost, plus
counts above 33.33 ms and 50 ms. Hidden tabs, briefing, mission selection
and locked sessions clear the sample window; resumption starts fresh.
No network telemetry, persistence, HUD or simulation changes.
These are diagnostics, not performance acceptance thresholds; compare
actual mobile and desktop runs before tuning art quality or frame budgets.
