import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('frontend and local API dependency graphs use committed registry locks', () => {
  for (const prefix of ['', 'backend/']) {
    const pkg = JSON.parse(read(prefix + 'package.json'));
    const lock = JSON.parse(read(prefix + 'package-lock.json'));
    assert.equal(lock.lockfileVersion, 3);
    assert.equal(lock.name, pkg.name);
    assert.equal(lock.version, pkg.version);
    assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies);
    assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies);
    for (const [name, entry] of Object.entries(lock.packages)) {
      if (!name) continue;
      const url = new URL(entry.resolved);
      assert.equal(url.origin, 'https://registry.npmjs.org');
      assert.ok(!url.username && !url.password && !url.search && !url.hash);
      assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]+={0,2}$/);
    }
    const docker = read(prefix + 'Dockerfile');
    assert.ok(docker.includes('COPY package.json package-lock.json ./'));
    assert.match(docker, /RUN npm ci /);
    assert.doesNotMatch(docker, /RUN npm install /);
  }
  const lock = JSON.parse(read('package-lock.json'));
  const root = JSON.parse(read('package.json'));
  for (const arch of ['x64', 'arm64']) {
    for (const abi of ['gnu', 'musl']) {
      assert.equal(lock.packages['node_modules/@rollup/rollup-linux-' + arch + '-' + abi].version, root.overrides.rollup);
    }
    assert.ok(lock.packages['node_modules/@esbuild/linux-' + arch]);
  }
});

test('CI uses the lock and required Compose runs on every PR', () => {
  const flow = read('.github/workflows/ci.yml');
  assert.ok(flow.includes("hashFiles('package-lock.json')"));
  assert.ok(flow.includes('run: npm ci --no-audit --no-fund'));
  assert.ok(flow.includes('persist-credentials: false'));
  assert.doesNotMatch(flow, /LOCK_PART=|run: npm install /);
  const compose = read('.github/workflows/compose.yml');
  // Main's required compose-smoke context must never be missing due to path filters.
  assert.match(compose, /on:\n  pull_request:\n    branches: \[main\]/);
  assert.doesNotMatch(compose, /^\s+(?:paths|paths-ignore|branches-ignore):/m);
  assert.match(compose, /^  compose-smoke:\n/m);
  assert.ok(read('backend/Dockerfile').includes('RUN npm ci --omit=dev'));
  assert.ok(read('backend/Dockerfile').includes('USER node'));
});
