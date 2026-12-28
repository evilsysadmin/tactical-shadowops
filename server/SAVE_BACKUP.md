# Tactical staging save backup format (offline rehearsal)

This is a credential-free codec and a disposable Mongo integration rehearsal,
not an installed backup operator. No scheduled backup, live read, restore,
new endpoint, credential, upload artifact or production change is introduced.

- Captured records use the existing exact account ID, revision, validated
  JSON snapshot bytes and BSON UTC date. The codec rejects unknown fields,
  duplicate account IDs, invalid/unsupported snapshots and excessive size.
- AES-256-GCM encrypts the whole archive with a caller-provided 32-byte key
  and independent random 96-bit nonce. The fixed format identifier is
  authenticated; no subject, snapshot or record count is outside ciphertext.
  Authenticate before decoding. No logging of input or decrypted data.
- The CI integration reads synthetic rows in a snapshot transaction from its
  disposable loopback replica set, seals them, verifies rejection with the
  wrong key, and restores them into a brand-new isolated collection. The
  real save request handler verifies per-account reads, preserved revisions,
  missing proof denial, stale writer denial and a new accepted write. The
  original collection is unchanged by the restore.
- The 32 MiB/8192-record limits are deliberately finite; a full or invalid
  dataset must block rather than emit a partial backup. Before relying on
  this format in A1, measure real aggregate memory and use a consistent
  snapshot, a narrowly scoped backup reader, private encrypted custody with
  separately protected key, verified retention and an independently
  authenticated restore into a fresh namespace. A real restore must never
  overwrite the active collection or automatically promote stale data.

The actual deployment and cadence belong to Infra. This rehearsal cannot
establish a current real backup or authorize cloud-save activation.
