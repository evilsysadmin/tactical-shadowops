import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const bases = path => [...read(path).matchAll(/^FROM (\S+)/gm)].map(m => m[1]);

test('Docker build bases retain explicit families and immutable digests', () => {
  const [node, nginx] = bases('Dockerfile');
  const [local] = bases('backend/Dockerfile');
  const [server] = bases('server/Dockerfile');
  assert.match(node, /^node:22-alpine@sha256:[a-f0-9]{64}$/);
  assert.equal(local, node, 'local API and frontend share the same Alpine base');
  assert.match(nginx, /^nginxinc\/nginx-unprivileged:stable-alpine@sha256:[a-f0-9]{64}$/);
  assert.match(server, /^node:22-bookworm-slim@sha256:[a-f0-9]{64}$/);
});

test('base-image refresh policy and architecture validation stay in place', () => {
  const policy = read('.github/dependabot.yml');
  assert.match(policy, /package-ecosystem: docker/);
  for (const dir of ['/', '/backend', '/server']) assert.ok(policy.includes('      - "' + dir + '"'));
  assert.match(policy, /interval: weekly/);
  assert.match(policy, /open-pull-requests-limit: 2/);
  assert.match(policy, /group-by: dependency-name/);
  const compose = read('.github/workflows/compose.yml');
  assert.ok(compose.includes('docker buildx imagetools inspect --raw'));
  assert.ok(compose.includes('{("linux", "amd64"), ("linux", "arm64")} <= platforms'));
  assert.ok(read('.github/workflows/save-image-ci.yml').includes('ubuntu-24.04-arm'));
});
