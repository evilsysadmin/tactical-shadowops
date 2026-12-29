import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,bindSideJob,settleSideJob,sideJobQuote,normalizeMercenary} from '../src/mercenarySideJobs.js';
import {MOST,carriedGuns,expenseItems,gunBulk,jobExpenses,jobRoute,normalizeExpenses} from '../src/jobExpenses.js';
import {jobSite,HOME} from '../src/worldMap.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),far=job('cipher-hotel-recon');
test('work at home is free, everywhere else has a way to get there',()=>{
 for(const j of SIDE_JOBS){assert.equal(jobRoute(j)===null,jobSite(j)===HOME,j.id);if(jobRoute(j))assert.ok(jobRoute(j).way&&jobExpenses(j).total>0,j.id);}
 assert.equal(jobExpenses(job('rook-warehouse'),['mp5','mp5']).total,0);
});
test('street work across the border costs little and hiding nothing',()=>{
 for(const j of SIDE_JOBS.filter(j=>j.tier==='street')){const bill=jobExpenses(j,['mp5','glock17']);assert.ok(bill.total<=20,j.id);assert.equal(bill.hiding,0,j.id);}
});
test('small guns are cheaper to hide than long ones',()=>{
 assert.equal(gunBulk('raven-mp25')||gunBulk('sidearm'),1);
 const pistol=jobExpenses(far,['sidearm']),smg=jobExpenses(far,['mp5']);assert.ok(pistol.hiding>0&&smg.hiding>pistol.hiding);
 assert.deepEqual(carriedGuns({Vega:{primary:'mp5',secondary:'sidearm'},Echo:{primary:null,secondary:'sidearm'}}),['mp5','sidearm','sidearm']);
});
test('the bill never eats the job, whatever is carried',()=>{
 for(const j of SIDE_JOBS){const bill=jobExpenses(j,Array(8).fill('mp5'));assert.ok(bill.total<=j.pay*MOST,j.id);assert.equal(bill.total,bill.travel+bill.palms+bill.hiding);assert.equal(expenseItems(j,bill).reduce((n,i)=>n-i.credits,0),bill.total);}
});
test('the bill is fixed on departure, survives a save and is only paid on success',()=>{
 const record={issued:0,settled:0,mercenary:{reputation:100}},bound=bindSideJob(record,{id:far.id,scenario:far.scenario},1,['mp5','sidearm']);assert.equal(bound.ok,true);
 const saved=JSON.parse(JSON.stringify(bound.state)),state=normalizeMercenary(saved,1,0),bill=jobExpenses(far,['mp5','sidearm']);assert.deepEqual(state.active.costs,{travel:bill.travel,palms:bill.palms,hiding:bill.hiding});
 const report={success:true,funding:'salvage',clean:true,shots:0,intelSecured:true,computers:['computer-security'],computerIds:['computer-security']};
 const lost=settleSideJob({issued:1,settled:0,mercenary:state},1,{...report,success:false},{id:far.id,scenario:far.scenario});assert.equal(lost.payment.total,0);assert.deepEqual(lost.payment.items,[]);
 const near=job('rook-docks'),go=bindSideJob(record,{id:near.id,scenario:near.scenario},1,['sidearm']),won=settleSideJob({issued:1,settled:0,mercenary:go.state},1,report,{id:near.id,scenario:near.scenario});
 assert.equal(won.contractSuccess,true);assert.equal(won.payment.total,near.pay-jobExpenses(near).total);assert.ok(won.payment.items.some(i=>i.credits<0&&/Viaje/.test(i.label)));
});
test('a client who trusts the crew can pay for the trip, but not for hiding the guns',()=>{
 const base={issued:2,settled:2},fresh={...base,mercenary:{reputation:100}},known={...base,mercenary:{reputation:100,clients:{Cipher:{attempts:1,completed:1,recent:[]}}}};
 assert.equal(sideJobQuote(fresh,far.id,'travel'),null);assert.deepEqual(sideJobQuote(known,far.id,'travel'),{fee:far.pay,terms:'travel'});
 const bill=jobExpenses(far,['mp5'],{terms:'travel'});assert.deepEqual([bill.travel,bill.palms],[0,0]);assert.ok(bill.hiding>0);
 assert.equal(sideJobQuote({...base,mercenary:{reputation:0,clients:{Rook:{attempts:1,completed:1,recent:[]}}}},'rook-warehouse','travel'),null);
});
test('a tampered bill is ignored',()=>{for(const bad of [{travel:-5},{travel:1.5},{travel:9999},{palms:'3'},{},null])assert.equal(normalizeExpenses(bad,300),null);});
