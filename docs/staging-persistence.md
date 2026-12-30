# Tactical staging — private save service

Source contract only; no live deployment is asserted. Follow ShadowOps Infra ownership and the existing Football edge-to-origin pattern.

- Host: staging.tactical.shadowops.dpdns.org; audience tactical; staging Identity only.
- Private Mongo database shadowops_tactical_staging, collection saves, unique _id = verified UUIDv4. Provision a distinct scoped Mongo principal, no public Mongo listener and no reuse of Identity credentials.
- Edge verifies signature, audience, issuer and live session freshness on every protected request. It must strip all caller-supplied identity/proof headers and inject x-tactical-subject and a distinct tsc1_ service proof; only the edge and private API receive that secret. Require exact same-origin PUT and JSON. Do not expose a browser-to-Mongo or direct authenticated origin bypass.
- GET /api/save returns empty revision 0 or the current snapshot and revision. PUT takes {revision,snapshot}; CAS conflict 409, storage outage 503, unknown/future/corrupt snapshot protected. 512 KiB maximum. Snapshot version 1 has explicit slots career, economy, roster, deployment, campaign, contracts and mission; absent slots are absent state. Audio preferences and local score records remain local initially.
- This is a private single-player snapshot store, not a server-authoritative game simulation or anti-cheat system. Slot envelopes and roster are validated; deeper mission/economy validation and client integration are still required before cloud saving is enabled.
- API readiness: /readyz and /api/ready, plus the exact source at /api/release, on a private listener (port 8080 in the image). Run with Node 22, Mongo 6.20.0 driver, TACTICAL_MONGODB_URI, TACTICAL_SAVE_SERVICE_CREDENTIAL, TACTICAL_SAVE_PORT (default 8080, published by Infra on its own loopback port). Test: node --test server/save-api.test.mjs. Never put secrets in a build artifact or Git.
- Before enabling: isolated deployment, verified edge, per-UUID client storage, explicit import of legacy local progress (never automatic), load before starting game, acknowledge saved state only after server ACK, revision conflicts without overwrite, live two-account test, outage/refresh, backup/restore. Initial staging can run without this feature.

## OCI A1 runtime candidate
The repository includes an ARM64-tested Node container and a loopback-only Compose candidate in server/compose.staging.yml. The image copies only the save service and its two domain modules, runs as a non-root user and checks actual Mongo readiness. Infra must allocate the port, provide secrets from its existing custody, and integrate its existing edge-to-origin routing. No public listener or automatic deployment is created by this source PR. The container uses the dedicated database named above, not the Identity database. Build and verify on the existing A1; no new VM is required.

## Native ARM64 artifact handoff
On a main push affecting the save runtime or image workflow, the native ARM64
CI job now uploads `tactical-save-arm64-<source-sha>` after its architecture,
non-root and import checks. The artifact contains exactly the compressed Docker
image archive and a JSON receipt carrying source SHA, image ID, architecture and
archive SHA256. The private Infra publisher must independently admit the matching
successful main CI run and GitHub artifact digest, then verify archive and
image identity before use. This workflow does not push an image to a registry,
access Mongo or A1 credentials, or deploy the service. Existing Mongo integration
CI remains a separate required runtime check. Frontend-only revisions do not
rebuild this unchanged service.

## Browser enablement contract
The game starts with local account storage unless the verified session response
explicitly includes `cloud_save: true`. The current edge does not advertise
that capability. Once the origin is deployed and verified, the edge may enable
it; the browser then reconciles before game initialization, asks before
replacing divergent progress, and sends changed snapshots at a bounded interval
only after successful reconciliation. A conflict or failed acknowledgement
stops remote writes. Session loss stops the controller and blocks the game.
No capability is inferred from URL parameters, local settings or a missing
endpoint. This is not a guarantee of persistence at tab close: local storage
remains the immediate checkpoint and the remote indicator acknowledges only
the last completed synchronization.

## Signed registry image
`api.yml` boots the locked-down container against a disposable Mongo on both
architectures. On main it then publishes `ghcr.io/evilsysadmin/tactical-api:staging-<source-sha>`
with a GitHub build attestation, which is what the registered staging backend
in Infra admits. Main also moves with unrelated game changes; run the workflow
by hand to get an image for the exact current main. It deploys nothing.
