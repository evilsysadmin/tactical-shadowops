import test from 'node:test';
import assert from 'node:assert/strict';
import {TOUCH_WINDOW,finishItem,ghostRemark,isGhostly,jobRate,missionTouch,normalizeTouch,priced,rateNote,recordTouch,styleWorth} from '../src/companyRate.js';
import {SIDE_JOBS,normalizeMercenary,settleSideJob,sideJobOffers,sideJobQuote} from '../src/mercenarySideJobs.js';
const ghost={success:true,clean:true,ghost:true,shots:0},quiet={success:true,clean:true},messy={success:true,clean:false,shots:20,neutralized:6};
const wallet=(touch,reputation=15,settled=5)=>({issued:settled,settled,balance:0,mercenary:{reputation,...(touch?{touch}:{})}});
const job=SIDE_JOBS.find(j=>j.id==='mantis-helix'),dirty=SIDE_JOBS.find(j=>j.id==='rook-brute-docks');
test('ghosts are dear, brutes are cheap, and rough work has its own price',()=>{
 const at=touch=>priced({reputation:15,touch},job).pay;
 assert.equal(at([]),job.pay);assert.equal(at(Array(5).fill('ghost')),Math.floor(job.pay*.15)*10);assert.ok(at(['ghost'])>at(['quiet'])&&at(['quiet'])>at(['plain']));assert.ok(at(Array(5).fill('loud'))<job.pay*.7);
 for(const t of ['ghost','loud'])assert.equal(jobRate({reputation:10,touch:Array(5).fill(t)},dirty),1);
 assert.ok(styleWorth({conduct:['loud','loud','loud']})<0,'older saves still count');
});
test('a name above what the job asks for is paid too, up to a limit',()=>{
 assert.equal(jobRate({reputation:15},job),1);assert.equal(jobRate({reputation:35},job),1.1);assert.ok(jobRate({reputation:100},{minReputation:0,pay:1})<=1.35);assert.equal(jobRate({},job),1);
});
test('only the last few nights count; wars and sieges say nothing',()=>{
 let t=[];for(let i=0;i<9;i++)t=recordTouch(t,ghost);assert.equal(t.length,TOUCH_WINDOW);assert.equal(isGhostly({touch:t}),true);
 assert.deepEqual(recordTouch(t,{...messy,combatZone:true}),t);t=recordTouch(t,messy);assert.equal(isGhostly({touch:t}),false);
 assert.deepEqual(normalizeTouch(['plain','plain']),[]);assert.deepEqual(normalizeTouch(['__proto__','ghost',7]),['ghost']);assert.equal(missionTouch({success:false,ghost:true}),'plain');
 assert.deepEqual(normalizeMercenary({touch:['ghost','x']},1,1).touch,['ghost']);
});
test('the quote, the binding and the payment agree, and the finish is settled apart',()=>{
 const w=wallet(['ghost','ghost','quiet']),offer=sideJobOffers(w).find(j=>j.id===job.id);assert.ok(offer.pay>job.pay&&offer.basePay===job.pay);assert.equal(sideJobQuote(w,job.id).fee,offer.pay);
 const run=w.issued+1,active={...w,issued:run,mercenary:{...w.mercenary,active:{id:job.id,run,fee:offer.pay}}};
 const paid=r=>settleSideJob(active,run,{funding:'salvage',intelSecured:true,...r},{id:job.id,scenario:job.scenario});
 const a=paid(ghost),items=a.payment.items;assert.equal(items[0].credits,offer.pay);assert.deepEqual(items[1],{label:'Fantasmas',credits:Math.round(offer.pay*.25)});assert.equal(a.state.touch[0],'ghost');
 assert.ok(!paid(quiet).payment.items.some(i=>i.label==='Fantasmas'));
});
test('a mess on a calm job is deducted, never on rough work',()=>{
 assert.deepEqual(finishItem(job,messy,1000),{label:'Chapuza',credits:-150});assert.equal(finishItem(dirty,messy,1000),null);assert.equal(finishItem(dirty,ghost,1000),null);
});
test('the reason is told where the price is read, and the morning after somebody swears',()=>{
 assert.equal(rateNote({reputation:0},job),null);assert.equal(rateNote({touch:['ghost']},job).kind,'ghost');assert.equal(rateNote({touch:['loud','loud']},job).kind,'loud');assert.equal(rateNote({touch:['loud','loud']},dirty),null);
 assert.match(ghostRemark(ghost,'bank-v1',0).speaker,/inspector/);assert.match(ghostRemark(ghost,'docks-v1',2).speaker,/encargado/);assert.equal(ghostRemark(quiet,'bank-v1'),null);
});
