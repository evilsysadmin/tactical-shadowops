import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBrowserEvidence} from '../scripts/browser-evidence.mjs';
function fixture(mode){
 const calls=[],logs=[],warnings=[];
 const evidence=createBrowserEvidence(mode,{log:line=>logs.push(line),warn:(...args)=>warnings.push(args)});
 return {evidence,calls,logs,warnings,target:{screenshot:async options=>{calls.push(options);if(options.path==='broken')throw Error('timeout');}}};
}
test('local and PR default captures success and diagnostic evidence without masking failure',async()=>{
 const {evidence,calls,logs,warnings,target}=fixture(undefined);
 await evidence.capture(target,{path:'ordinary'});
 await evidence.capture(target,{path:'broken'},true);
 evidence.report();
 assert.deepEqual(calls,[{timeout:15000,path:'ordinary'},{timeout:15000,path:'broken'}]);
 assert.equal(warnings.length,1);
 assert.match(logs[0],/mode=full captured=1 skipped=0 failed=1 elapsed_ms=\d+/);
});
test('main keeps explicit failures and skips only optional success evidence',async()=>{
 const {evidence,calls,logs,target}=fixture('failures');
 await evidence.capture(target,{path:'ordinary'});
 await evidence.capture(target,{path:'actual diagnostic',fullPage:true},true);
 evidence.report();
 assert.deepEqual(calls,[{timeout:15000,path:'actual diagnostic',fullPage:true}]);
 assert.match(logs[0],/mode=failures captured=1 skipped=1 failed=0 elapsed_ms=\d+/);
 assert.throws(()=>createBrowserEvidence('unknown'),/Unknown TACTICAL_BROWSER_EVIDENCE/);
});
test('only main pushes choose failure evidence; existing failure captures remain explicit',()=>{
 const ci=readFileSync(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8');
 const smoke=readFileSync(new URL('../scripts/browser-smoke.mjs',import.meta.url),'utf8');
 assert.ok(ci.includes("TACTICAL_BROWSER_EVIDENCE: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' && 'failures' || 'full' }}"));
 assert.ok(ci.includes('run: npm run test:browser'));
 assert.ok(smoke.includes("capture(page,{path:'artifacts/touch-failure.png',fullPage:true},true)"));
 assert.ok(smoke.includes("capture(lootPage,{path:'artifacts/inventory-drag-failure.png'},true)"));
});
