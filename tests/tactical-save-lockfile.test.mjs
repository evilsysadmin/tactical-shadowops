import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('save API dependency graph is locked to public npm packages with integrity', () => {
  const pkg = JSON.parse(read('server/package.json'));
  const lock = JSON.parse(read('server/package-lock.json'));
  assert.equal(lock.lockfileVersion, 3);
  assert.equal(lock.name, pkg.name);
  assert.equal(lock.version, pkg.version);
  assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies);
  assert.equal(lock.packages['node_modules/mongodb'].version, pkg.dependencies.mongodb);
  for (const [name, entry] of Object.entries(lock.packages)) {
    if (!name) continue;
    const url = new URL(entry.resolved);
    assert.equal(url.origin, 'https://registry.npmjs.org');
    assert.ok(!url.username && !url.password && !url.search && !url.hash);
    assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]+={0,2}$/);
  }
});

test('save CI and native image consume the same committed dependency lock', () => {
  const flow = read('.github/workflows/mongo-save-ci.yml');
  const docker = read('server/Dockerfile');
  assert.match(flow, /npm ci --prefix server --no-audit --no-fund --ignore-scripts/);
  assert.doesNotMatch(flow, /TACTICAL_SERVER_LOCKFILE=|npm install --prefix server/);
  assert.match(docker, /COPY server\/package\.json server\/package-lock\.json \.\/server\//);
  assert.match(docker, /RUN npm ci --prefix server --omit=dev --ignore-scripts/);
  assert.doesNotMatch(docker, /npm install --prefix server/);
  assert.match(docker, /^USER 65532:65532$/m);
});
