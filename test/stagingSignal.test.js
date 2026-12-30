import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const sha = 'a'.repeat(40);
const workflow = readFileSync(new URL('../.github/workflows/signal-shadowops-infra.yml', import.meta.url), 'utf8');
const body = workflow.split('        run: |\n')[1].split('\n').map(line => line.slice(10)).join('\n');

function simulate(statuses, supersede = false, readFailure = false, lineage = true) {
  const dir = mkdtempSync(join(tmpdir(), 'tactical-signal-'));
  try {
    const mock = `#!/bin/bash
set -eu
case "$1" in
  api)
    [[ "$GH_TOKEN" == read ]]
    if [[ "$2" == *'/compare/'* ]]; then echo "$LINEAGE"; exit 0; fi
    n=$(cat "$MOCK_DIR/reads" 2>/dev/null || echo 0)
    n=$((n+1)); echo "$n" > "$MOCK_DIR/reads"
    if [[ "$READ_FAILURE" == true && "$n" == 1 ]]; then
      echo 'gh: simulated error (HTTP 503)' >&2; exit 1
    fi
    if [[ "$SUPERSEDE" == true && "$n" -gt 1 ]]; then echo "$NEW_SHA"; else echo "$SOURCE_SHA"; fi
    ;;
  workflow)
    [[ "$GH_TOKEN" == dispatch ]]
    [[ "$*" == "workflow run tactical-staging.yml --repo evilsysadmin/shadowops-infra --ref main -f mode=release -f source_sha=$SOURCE_SHA" ]]
    n=$(cat "$MOCK_DIR/dispatches" 2>/dev/null || echo 0)
    n=$((n+1)); echo "$n" > "$MOCK_DIR/dispatches"
    status=$(sed -n "\${n}p" "$MOCK_DIR/statuses")
    if [[ "$status" == 200 ]]; then exit 0; fi
    echo "gh: simulated error (HTTP $status)" >&2; exit 1
    ;;
  *) exit 99 ;;
esac
`;
    for (const [name, content] of [['gh', mock], ['sleep', '#!/bin/sh\nexit 0\n']]) {
      const file = join(dir, name);
      writeFileSync(file, content); chmodSync(file, 0o755);
    }
    writeFileSync(join(dir, 'statuses'), statuses.join('\n') + '\n');
    const result = spawnSync('bash', ['-c', body], {encoding:'utf8', timeout:5000, env:{
      ...process.env, PATH: dir + ':' + process.env.PATH, MOCK_DIR:dir,
      SOURCE_SHA:sha, NEW_SHA:'b'.repeat(40), SOURCE_READ_TOKEN:'read',
      INFRA_ACTIONS_TOKEN:'dispatch', SUPERSEDE:String(supersede),
      READ_FAILURE:String(readFailure), LINEAGE:String(lineage), GITHUB_STEP_SUMMARY:join(dir,'summary')
    }});
    return {...result, reads:Number(readFileSync(join(dir,'reads'),'utf8')),
      dispatches:Number(readFileSync(join(dir,'dispatches'),'utf8'))};
  } finally { rmSync(dir,{recursive:true,force:true}); }
}

test('signal retries transient dispatch, rechecking main each attempt', () => {
  const r = simulate([503,502,200]);
  assert.equal(r.status,0,r.stderr); assert.equal(r.reads,3); assert.equal(r.dispatches,3);
  assert.match(r.stdout,/TACTICAL_STAGING_WAKEUP_REQUESTED/);
});
test('signal retries transient source lookup before dispatch', () => {
  const r = simulate([200],false,true);
  assert.equal(r.status,0,r.stderr); assert.equal(r.reads,2); assert.equal(r.dispatches,1);
});
test('signal retains the exact ancestor after source advances', () => {
  const r = simulate([503,200],true);
  assert.equal(r.status,0,r.stderr); assert.equal(r.dispatches,2);
  assert.match(r.stdout,/TACTICAL_STAGING_WAKEUP_REQUESTED/);
});
test('signal fails closed when the old source is not an ancestor', () => {
  const r = simulate([503,200],true,false,false);
  assert.notEqual(r.status,0); assert.equal(r.dispatches,1);
  assert.match(r.stderr,/TACTICAL_STAGING_SOURCE_LINEAGE_REJECTED/);
  assert.doesNotMatch(r.stdout,/TACTICAL_STAGING_WAKEUP_REQUESTED/);
});
test('signal fails closed on exhausted or permanent errors', () => {
  for (const [codes,count] of [[[503,503,503,503,503],5],[[403,200],1]]) {
    const r = simulate(codes);
    assert.notEqual(r.status,0); assert.equal(r.dispatches,count);
    assert.doesNotMatch(r.stdout,/TACTICAL_STAGING_WAKEUP_REQUESTED/);
    if(count===5) assert.match(r.stdout,/GITHUB_UPSTREAM_UNAVAILABLE/);
  }
});
