# Directional art diagnostics

Inspect the running game's local diagnostics in the browser developer console:

```js
JSON.parse(document.querySelector('#game').dataset.directionalArtStats)
```

The snapshot is published at scene creation and on request lifecycle
changes, not each render. It includes requested, pending, loaded and failed
counts; nominal decoded RGBA8 bytes calculated from actual registered image
dimensions; per-kind counters for idle, walk and aim; failure reason counts
(network, timeout, invalid dimensions, registration); and a soft budget
of 80 MiB for directional atlas data.

An initial two-pistol squad with canonical atlas dimensions should report
14 loaded atlases / 52 MiB when all requests succeed. Two pistol+SMG
operatives should report 20 atlases / 76 MiB. Previously loaded textures
remain counted during the session. The budget flags values above 80 MiB;
it does not reject, unload, or downgrade art. This is an initial engineering
threshold, not a measured device capability.

The bytes represent width × height × 4 for registered atlas images,
not GPU allocations, compressed transfer bytes, mipmaps, duplication
between CPU and GPU, legacy art, props or environment textures. The
diagnostics are local only, with no network reporting or account data.
A new scene has independent metrics. Browser/device validation is required
before defining a hard memory cap or eviction policy.

## Request-to-ready timing

`timing.ready` and `timing.failed` report completed request durations separately (samples, meanMs, p95Ms, maxMs, slowestKey). `timingByKind` provides the same summaries for idle, walk and aim. Timing starts when the loader records the request, ends after successful frame registration or a terminal failure, and includes browser fetching/decoding, main-thread scheduling and synchronous registration. It is not pure network latency or GPU execution time. Pending requests have no completed duration; failures never contaminate the ready distribution. A duplicate request or terminal event cannot overwrite its original timing. Small samples are not a statistically robust p95; inspect sample counts. No polling, network reporting, retries, or new DOM fields are needed. Invalid clock durations are excluded without changing load outcomes.
