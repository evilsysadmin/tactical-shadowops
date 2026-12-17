import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../.github/workflows/' + name + '.yml', import.meta.url), 'utf8');

test('disposable save and Compose gates cancel only superseded PR revisions', () => {
  for (const name of ['compose', 'mongo-save-ci', 'save-image-ci']) {
    const flow = read(name);
    assert.ok(flow.includes('group: tactical-' + name + '-${{ github.event_name == \'pull_request\' && github.event.pull_request.number || github.run_id }}'));
    assert.ok(flow.includes("cancel-in-progress: ${{ github.event_name == 'pull_request' }}"));
    assert.ok(flow.includes('persist-credentials: false'));
    assert.ok(flow.includes('workflow_dispatch:'));
    assert.ok(flow.includes('pull_request:'));
    assert.doesNotMatch(flow, /secrets\./);
    if (name !== 'compose') assert.ok(flow.includes('push:\n    branches: [main]'));
  }
  assert.ok(read('compose').includes('docker compose down -v'));
  assert.ok(read('mongo-save-ci').includes('node --test server/mongo-integration.mjs'));
  const image = read('save-image-ci');
  assert.ok(image.includes('ubuntu-24.04-arm'));
  assert.ok(image.includes('docker load -i save-release/tactical-save.tar.gz'));
  assert.ok(image.includes("if: github.event_name == 'push' && github.ref == 'refs/heads/main'"));
  assert.ok(image.includes('tactical-save-arm64-${{ github.sha }}'));
});
