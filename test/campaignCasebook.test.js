import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignCasebook} from '../src/campaignCasebook.js';
import {SIDE_JOBS,sideJobOffers,bindSideJob,settleSideJob,sideJobClosure} from '../src/mercenarySideJobs.js';
const entry=(id,run,success=true)=>({id,run,success,paid:success?100:0});
const wallet=(prefix='rook')=>({issued:4,settled:4,balance:100,mercenary:{reputation:25,commitments:{'dock-ledger':{id:prefix+'-dock-ledger',run:2}},closed:{'rook-docks':entry('rook-docks',1),[prefix+'-dock-ledger']:entry(prefix+'-dock-ledger',2),[prefix+'-dock-ledger-followup']:entry(prefix+'-dock-ledger-followup',3)}}});
test('a recovering team has a small repeatable job and no fabricated campaign progress',()=>{
 const b=campaignCasebook(null,{issued:0,settled:0,mercenary:{reputation:0}});assert.equal(b.main.title,'Investigación pendiente');assert.ok(b.main.rows.every(r=>r.state==='locked'));assert.ok(b.recovery.launch);assert.match(b.recovery.text,/60 €/);assert.equal(b.cases[0].rows[0].id,'rook-warehouse');assert.equal(b.cases[0].rows[0].state,'available');
});
test('the manifest branch remembers its patron and opens only the next authored operation',()=>{
 for(const prefix of ['rook','cipher']){const w=wallet(prefix),book=campaignCasebook(null,w),c=book.cases.find(c=>c.title==='La ruta de los manifiestos');assert.equal(c.rows.filter(r=>r.state==='complete').length,3);const next=prefix==='rook'?'rook-rail-cut':'cipher-rail-proof';assert.equal(c.rows.at(-1).id,next);assert.equal(c.rows.at(-1).state,'available');assert.ok(!sideJobOffers(w).some(j=>j.id===(prefix==='rook'?'cipher-rail-proof':'rook-rail-cut')));assert.ok(!c.rows.some(r=>r.id===prefix+'-garage-witness'));}
});
test('a failed new story chapter can be retried, but cannot open the next clue before success',()=>{
 const w=wallet(),job=SIDE_JOBS.find(j=>j.id==='rook-rail-cut'),bound=bindSideJob(w,job,5);assert.ok(bound.ok);
 const failed=settleSideJob({...w,issued:5,mercenary:bound.state},5,{success:false,funding:'salvage'},job);assert.ok(failed.ok);const next={...w,issued:5,settled:5,mercenary:failed.state};assert.equal(sideJobClosure(next,job.id),null);assert.ok(sideJobOffers(next).some(j=>j.id===job.id));assert.ok(!sideJobOffers(next).some(j=>j.id==='rook-garage-witness'));assert.match(campaignCasebook(null,next).cases[0].rows.at(-1).text,/Reintento/);assert.ok(bindSideJob(next,job,6).ok);
 const succeeded={...next,issued:6,settled:6,mercenary:{...next.mercenary,closed:{...next.mercenary.closed,[job.id]:entry(job.id,6)}}};assert.ok(sideJobOffers(succeeded).some(j=>j.id==='rook-garage-witness'));assert.ok(!sideJobOffers(succeeded).some(j=>j.id===job.id));
});
