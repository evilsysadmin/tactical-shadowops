# Tactical staging — private save service

Source contract only; no live deployment is asserted. Follow ShadowOps Infra ownership and the existing Football edge-to-origin pattern.

- Host: staging.tactical.shadowops.dpdns.org; audience tactical; staging Identity only.
- Private Mongo database shadowops_tactical_staging, collection saves, unique _id = verified UUIDv4. Provision a distinct scoped Mongo principal, no public Mongo listener and no reuse of Identity credentials.
- Edge verifies signature, audience, issuer and live session freshness on every protected request. It must strip all caller-supplied identity/proof headers and inject x-tactical-subject and a distinct tsc1_ service proof; only the edge and private API receive that secret. Require exact same-origin PUT and JSON. Do not expose a browser-to-Mongo or direct authenticated origin bypass.
- GET /api/save returns empty revision 0 or the current snapshot and revision. PUT takes {revision,snapshot}; CAS conflict 409, storage outage 503, unknown/future/corrupt snapshot protected. 512 KiB maximum. Snapshot version 1 has explicit slots career, economy, roster, deployment, campaign, contracts and mission; absent slots are absent state. Audio preferences and local score records remain local initially.
- This is a private single-player snapshot store, not a server-authoritative game simulation or anti-cheat system. Slot envelopes and roster are validated; deeper mission/economy validation and client integration are still required before cloud saving is enabled.
- API readiness: /readyz on a private listener. Run with Node 22, Mongo 6.20.0 driver, TACTICAL_MONGODB_URI, TACTICAL_SAVE_SERVICE_CREDENTIAL, TACTICAL_SAVE_PORT (default 9280, subject to Infra allocation). Test: node --test server/save-api.test.mjs. Never put secrets in a build artifact or Git.
- Before enabling: isolated deployment, verified edge, per-UUID client storage, explicit import of legacy local progress (never automatic), load before starting game, acknowledge saved state only after server ACK, revision conflicts without overwrite, live two-account test, outage/refresh, backup/restore. Initial staging can run without this feature.
