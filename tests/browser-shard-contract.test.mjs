import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../scripts/browser-smoke.mjs',import.meta.url),'utf8');
const ci=readFileSync(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8');
test('fixed exhaustive shard selection and all local default',()=>{
 assert.match(src,/process\.env\.TACTICAL_BROWSER_SHARD\?\?'all'/);
 assert.match(src,/const shards=\['field','maps','stock','scenarios','contracts'\]/);
 assert.match(src,/throw Error\('Unknown TACTICAL_BROWSER_SHARD/);
 for(const shard of ['field','maps','stock','scenarios','contracts']){
  assert.equal(src.split("if(runShard('"+shard+"'))").length,2);
  assert.match(src,new RegExp('TACTICAL_BROWSER_SHARD_PASSED '+shard));
 }
 assert.match(ci,/shard: \[field, maps, stock, scenarios, contracts\]/);
 assert.match(src,/selectedShard==='all'\|\|selectedShard===name/);
 assert.ok(src.indexOf("const firstVisitPage=")<src.indexOf("browser.newContext=async"),
  'the fresh title-screen page must be created before returning-player hooks');
});
test('single build and all-shard success + digest gate before immutable candidate upload',()=>{
 assert.equal(ci.split('run: npm run build').length,2);
 assert.match(ci,/browser:\s+needs: prepare/);
 const gate=ci.split('\n  validate:')[1];
 assert.match(gate,/needs: \[prepare, browser\]/);
 assert.match(gate,/if: always\(\)/);
 assert.match(gate,/\[\[ "\$PREPARE_RESULT" == success && "\$BROWSER_RESULT" == success \]\]/);
 assert.match(gate,/actual.*sha256sum/);
 assert.match(gate,/\[\[ "\$EXPECTED_DIST" =~ \^\[0-9a-f\]\{64\}\$ && "\$actual" == "\$EXPECTED_DIST" \]\]/);
 assert.match(gate,/name: tactical-staging-\$\{\{ github.sha \}\}/);
 assert.doesNotMatch(gate,/continue-on-error/);
 assert.equal(ci.split('name: tactical-staging-').length,2);
});
