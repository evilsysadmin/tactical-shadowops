import assert from 'node:assert/strict';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
const script='scripts/live-staging-continuity.mjs';
test('operator continuity probe is valid JavaScript',()=>{
 const result=spawnSync(process.execPath,['--check',script],{encoding:'utf8',timeout:10000});
 assert.equal(result.status,0,result.stderr);
});
test('live probe refuses CI even with synthetic opt-in',()=>{
 const result=spawnSync(process.execPath,[script],{encoding:'utf8',timeout:10000,
  env:{...process.env,CI:'true',TACTICAL_SYNTHETIC_ONLY:'yes',
   TACTICAL_SYNTHETIC_SUBJECT:'12345678-1234-4234-8234-123456789abc'}});
 assert.equal(result.status,1);
 assert.match(result.stdout,/"reason":"configuration"/);
});
