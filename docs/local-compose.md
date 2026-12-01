# Local stack (development only)

Run from the repository root with Docker Engine and Compose v2:

```sh
umask 077
printf 'MONGO_PASSWORD=%s\nWEB_PORT=8080\n' "$(openssl rand -hex 32)" > .env
docker compose up --build --wait
```

Open http://localhost:8080. The frontend and API share an origin through nginx.
Only the frontend publishes a port, bound to loopback. MongoDB and the API
stay on the internal Compose network. Mongo stores its data in a named volume.

```sh
curl -fsS http://localhost:8080/api/health
curl -fsS http://localhost:8080/api/ready
docker compose logs -f api
docker compose down
```

Liveness checks the HTTP process. Readiness checks Mongo with a bounded timeout.
Normal shutdown preserves the volume. Do not use `docker compose down -v`
unless you intentionally want to erase the local database. Keep the same
password in .env while reusing the initialized volume.

## Scope and next steps

The current game still uses browser localStorage for saves. This stack does not
upload or synchronize progress yet. No player data endpoints are exposed.
The local API uses development-only Mongo root credentials; production must use
a least-privilege app account, managed secrets, authentication integrated with
ShadowOps, TLS, backups and a separate environment.

Next: define a versioned per-account progress document, authenticated reads and
revision-checked writes, server-side validation and a one-time migration with
explicit conflict handling. Keep localStorage as an offline cache, not the
authoritative remote economy. Do not expose a generic public key-value API.
