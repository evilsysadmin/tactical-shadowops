import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,deskJobs,deskSize,sideJobOffers,featuredSideJobs,recommendedSideJob,jobKind,lastKind} from '../src/mercenarySideJobs.js';
const company=(reputation,settled=0,extra={})=>({issued:settled,settled,mercenary:{reputation,...extra}});
test('a crew nobody knows gets few jobs and a good name brings more',()=>{
 let last=0;
 for(const rep of [0,10,14,20,34,60,100]){
  const desk=deskJobs(company(rep)).filter(j=>j.client!=='Ferran');assert.ok(desk.length>=1&&desk.length<=deskSize(rep)+2,rep+': '+desk.length);
  assert.ok(desk.length>=last,'never fewer with more reputation');last=desk.length;
 }
 assert.ok(deskJobs(company(14)).filter(j=>!j.odd&&j.client!=='Ferran').length<=4);assert.ok(sideJobOffers(company(34)).length>deskJobs(company(34)).length*2);
});
test('the desk always holds what the hideout pins up, the advised job and both rivals or neither',()=>{
 for(let settled=0;settled<8;settled++)for(const rep of [0,12,18,34,100]){
  const record=company(rep,settled),ids=deskJobs(record).map(j=>j.id);
  for(const j of [...featuredSideJobs(record),recommendedSideJob(record)])assert.ok(ids.includes(j.id),j.id);
  assert.notEqual(ids.filter(id=>SIDE_JOBS.find(j=>j.id===id).conflictGroup).length,1);
  assert.ok(ids.every(id=>sideJobOffers(record).some(j=>j.id===id)));assert.deepEqual(ids,deskJobs(record).map(j=>j.id));
 }
});
test('jobs left out take their turn after other operations',()=>{
 const seen=new Set();for(let settled=0;settled<sideJobOffers(company(34)).length;settled++)for(const j of deskJobs(company(34,settled)))seen.add(j.id);
 for(const j of sideJobOffers(company(34)))if(!j.conflictGroup)assert.ok(seen.has(j.id),j.id);
});
test('a call from the phone box is one more job, never instead of another',()=>{
 for(const rep of [0,11])assert.ok(!deskJobs(company(rep)).some(j=>j.client==='Ferran'));for(const rep of [12,34,100])assert.equal(deskJobs(company(rep)).filter(j=>j.client==='Ferran').length,1);
});
test('never two plain errands on view, and the advised job is unlike the last one',()=>{
 for(const rep of [15,34,60,100])for(let n=0;n<12;n++){const desk=deskJobs(company(rep,n)).filter(j=>!j.odd&&!j.conflictGroup&&j.client!=='Ferran');assert.ok(desk.filter(j=>jobKind(j)==='plain').length<=1,rep+'/'+n);assert.ok(new Set(desk.map(jobKind)).size>=3);}
 let closed={},rep=0,before=null,same=0;
 for(let run=1;run<=24;run++){const record={issued:run-1,settled:run-1,mercenary:{reputation:rep,closed}};assert.equal(lastKind(record),before);const j=recommendedSideJob(record),kind=jobKind(j);if(kind===before)same++;before=kind;closed={...closed,[j.id]:{id:j.id,run,success:true,paid:1}};rep=Math.min(100,rep+2);}
 assert.equal(same,0);
});
