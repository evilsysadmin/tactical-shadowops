import test from 'node:test';
import assert from 'node:assert/strict';
import {STARTING_CREDITS,quoteMercenaryTreatment,treatMercenary,readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,lostContractRecoveryStatus,recoverLostContract,ACTIVE_MISSION_KEY} from '../src/economy.js';
import {sideJobOffers,featuredSideJobs,sideJobClosure,closedSideJobFiles} from '../src/mercenarySideJobs.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
const rookie={id:'rook-warehouse',scenario:'warehouse-v1'};
const veteran={id:'rook-docks',scenario:'docks-v1'};
const deploy=(s,job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const report={success:true,funding:'salvage'};
const settle=(s,run,job=rookie,outcome=report)=>settleEconomyRun(s,run,outcome,null,job);
test('novice job pays a small fixed fee into the real wallet once',()=>{
 const s=storage(),run=deploy(s,rookie);assert.equal(run.accepted,true);
 assert.equal(readEconomy(s).balance,STARTING_CREDITS);
 assert.equal(readEconomy(s).mercenary.active.id,rookie.id);
 const paid=settle(s,run.id);assert.equal(paid.accepted,true);
 assert.equal(paid.payment.total,90);assert.equal(paid.record.balance,STARTING_CREDITS+90);
 assert.equal(readEconomy(s).mercenary.reputation,3);
 assert.equal(settle(s,run.id).accepted,false);
});
test('locked job, wrong map and unknown contract cannot reserve a run',()=>{
 const s=storage();
 for(const request of [veteran,{...rookie,scenario:'lab-v1'},{id:'missing',scenario:'warehouse-v1'}]){
  assert.equal(deploy(s,request).accepted,false);
 }
 assert.equal(readEconomy(s).issued,0);
});
test('settlement requires the bound job and scenario, and rejects legacy salary stacking',()=>{
 const s=storage(),run=deploy(s,rookie).id;
 assert.equal(settle(s,run,veteran).accepted,false);
 assert.equal(settle(s,run,{...rookie,scenario:'lab-v1'}).accepted,false);
 assert.equal(settleEconomyRun(s,run,report,null).accepted,false);
 assert.equal(settle(s,run,rookie,{success:true}).accepted,false);
 assert.equal(settle(s,run).payment.total,90);
});
test('success opens better contracts, failure lowers reputation without pay',()=>{
 const s=storage();
 assert.equal(settle(s,deploy(s,rookie).id).accepted,true);
 assert.equal(readEconomy(s).mercenary.reputation,3);
 assert.deepEqual(sideJobOffers(readEconomy(s)).filter(j=>!j.odd).map(j=>j.id),[veteran.id,'rook-warehouse-mark','rook-club-locked'],'three ways to go on, and only one of them is a theft');
 assert.equal(deploy(s,rookie).accepted,false);
 const failed=settle(s,deploy(s,veteran).id,veteran,{success:false,funding:'salvage'});
 assert.equal(failed.payment.total,0);assert.equal(failed.record.mercenary.reputation,1);
 assert.equal(deploy(s,veteran).accepted,false);
 assert.equal(sideJobClosure(readEconomy(s),veteran.id).success,false);
 assert.ok(sideJobOffers(readEconomy(s)).length);
});
test('active contract blocks all replacement runs until explicitly settled',()=>{
 const s=storage(),old=deploy(s,rookie).id;
 assert.equal(beginEconomyRun(s),null);
 assert.equal(deploy(s,veteran).accepted,false);
 assert.equal(readEconomy(s).mercenary.active.run,old);
 assert.equal(recoverLostContract(s,old).accepted,true);
 assert.equal(sideJobClosure(readEconomy(s),rookie.id).success,false);
 assert.equal(deploy(s,rookie).accepted,false);
 const free=beginEconomyRun(s);assert.ok(free);
 assert.equal(settleEconomyRun(s,free,report).payment.total,0);
});
test('lost ordinary contract requires absent snapshot, exact run and successful storage write',()=>{
 const s=storage(),run=deploy(s,rookie).id,before=readEconomy(s);
 assert.deepEqual(lostContractRecoveryStatus(s),{available:true,run,id:rookie.id,amount:0});
 assert.equal(recoverLostContract(s,run+1).accepted,false);
 s.setItem(ACTIVE_MISSION_KEY,'{bad');
 assert.equal(recoverLostContract(s,run).accepted,false);
 assert.equal(s.getItem(ACTIVE_MISSION_KEY),'{bad');
 s.setItem(ACTIVE_MISSION_KEY,null);
 const blocked={...s,setItem(){throw Error('quota')}};
 assert.equal(recoverLostContract(blocked,run).accepted,false);
 assert.deepEqual(readEconomy(s),before);
 assert.equal(recoverLostContract(s,run).accepted,true);
 assert.equal(readEconomy(s).balance,before.balance);
 assert.equal(recoverLostContract(s,run).accepted,false);
});
test('failed write does not advance reputation or credit a fee',()=>{
 const s=storage(),run=deploy(s,rookie).id;
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(settle(blocked,run).accepted,false);
 assert.equal(readEconomy(s).balance,STARTING_CREDITS);
 assert.equal(readEconomy(s).mercenary.reputation,0);
 assert.equal(settle(s,run).accepted,true);
});

test('closed IDs survive later free operations and legacy history migration',()=>{
 const s=storage(),key='tactical-shadowops:economy:v1';
 const run=deploy(s,rookie);assert.equal(settle(s,run.id).accepted,true);
 let raw=JSON.parse(s.getItem(key));delete raw.mercenary.closed;s.setItem(key,JSON.stringify(raw));
 assert.equal(sideJobClosure(readEconomy(s),rookie.id).run,run.id);
 assert.equal(deploy(s,rookie).accepted,false);
 const free=beginEconomyRun(s);assert.ok(free);
 assert.equal(settleEconomyRun(s,free,report).accepted,true);
 raw=JSON.parse(s.getItem(key));delete raw.mercenary.clients;s.setItem(key,JSON.stringify(raw));
 assert.equal(sideJobClosure(readEconomy(s),rookie.id).success,true);
 assert.equal(deploy(s,rookie).accepted,false);
});
test('failed settlement write does not create closure; active run cannot be rebound',()=>{
 const s=storage(),run=deploy(s,rookie);
 assert.equal(deploy(s,rookie).accepted,false);
 assert.equal(sideJobClosure(readEconomy(s),rookie.id),null);
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(settle(blocked,run.id).accepted,false);
 assert.equal(sideJobClosure(readEconomy(s),rookie.id),null);
 assert.equal(settle(s,run.id).accepted,true);
 assert.equal(deploy(s,rookie).accepted,false);
});

test('closed archive is ordered, read-only and excludes active and free operations',()=>{
 const s=storage(),first=deploy(s,rookie);
 assert.deepEqual(closedSideJobFiles(readEconomy(s)),[]);
 assert.equal(settle(s,first.id).accepted,true);
 const next=deploy(s,veteran);
 assert.equal(closedSideJobFiles(readEconomy(s)).length,1);
 assert.equal(settle(s,next.id,veteran,{success:false,funding:'salvage'}).accepted,true);
 const free=beginEconomyRun(s);assert.ok(free);
 assert.equal(settleEconomyRun(s,free,report).accepted,true);
 const files=closedSideJobFiles(readEconomy(s));
 assert.deepEqual(files.map(f=>[f.id,f.client,f.success,f.paid]),[[veteran.id,'Rook',false,0],[rookie.id,'Rook',true,90]]);
 files[0].paid=999;
 assert.equal(closedSideJobFiles(readEconomy(s))[0].paid,0);
 assert.equal(deploy(s,rookie).accepted,false);
});

test('medical evidence commits with the extracted contract exactly once',()=>{
 const s=storage(),run=deploy(s,rookie);
 const wounds={Vega:60,Echo:15};
 const paid=settle(s,run.id,rookie,{...report,mercenaryWounds:wounds});
 assert.ok(paid.accepted);
 assert.deepEqual(readEconomy(s).mercenaryWounds,wounds);
 assert.equal(settle(s,run.id,rookie,{...report,mercenaryWounds:{Vega:0,Echo:0}}).accepted,false);
 assert.deepEqual(readEconomy(s).mercenaryWounds,wounds);
 const free=beginEconomyRun(s);
 assert.ok(settleEconomyRun(s,free,{success:true,mercenaryWounds:{Vega:0,Echo:0}}).accepted);
 assert.deepEqual(readEconomy(s).mercenaryWounds,wounds);
});
test('failed medical write never commits wounds separately from contract payment',()=>{
 const s=storage(),run=deploy(s,rookie);
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(settle(bad,run.id,rookie,{...report,mercenaryWounds:{Vega:60,Echo:15}}).accepted,false);
 assert.equal(readEconomy(s).mercenaryWounds,undefined);
 assert.ok(settle(s,run.id,rookie,{success:false,funding:'salvage',mercenaryWounds:{Vega:99,Echo:9}}).accepted);
 assert.deepEqual(readEconomy(s).mercenaryWounds,{Vega:55,Echo:9},'a failed night leaves marks, up to a point');
});

import {mercenaryMedicalStamp,mercenaryMedicalMatches,applyMercenaryMedical} from '../src/mercenaryMedical.js';
test('contract reservation rejects a treatment committed after briefing review without spending resources',()=>{
 const s=storage(),first=deploy(s,rookie);
 assert.ok(settle(s,first.id,rookie,{...report,mercenaryWounds:{Vega:60,Echo:15}}).accepted);
 const reviewed=readEconomy(s),stamp=mercenaryMedicalStamp(reviewed);
 const agents=[{name:'Vega',maxHp:100,hp:100},{name:'Echo',maxHp:100,hp:100}];
 applyMercenaryMedical(reviewed,agents);
 assert.ok(mercenaryMedicalMatches(reviewed,agents));
 const quote=quoteMercenaryTreatment(s,'Vega');assert.ok(quote.ok);
 assert.ok(treatMercenary(s,'Vega',quote).accepted);
 const treated=readEconomy(s);
 assert.equal(mercenaryMedicalMatches(treated,agents),false);
 const stale=beginEconomyRunWithStock(s,{},reviewed.issued,undefined,0,undefined,veteran,stamp);
 assert.equal(stale.reason,'medical-stale');
 assert.deepEqual(readEconomy(s),treated);
 applyMercenaryMedical(treated,agents);
 assert.ok(mercenaryMedicalMatches(treated,agents));
 assert.ok(beginEconomyRunWithStock(s,{},treated.issued,undefined,0,undefined,veteran,mercenaryMedicalStamp(treated)).accepted);
});
test('medical stamp is stable across key ordering',()=>{
 assert.equal(mercenaryMedicalStamp({mercenaryWounds:{Vega:60,Echo:15}}),mercenaryMedicalStamp({mercenaryWounds:{Echo:15,Vega:60}}));
});
test('the hideout pins story openers and rotates the last place',()=>{
 const at=(settled,extra={})=>featuredSideJobs({issued:settled,settled,mercenary:{reputation:25,...extra}}).map(j=>j.id);
 assert.equal(at(0)[0],'iris-warehouse-rescue','work that opens more work');assert.equal(new Set(at(0)).size,3);
 const last=new Set([0,1,2,3,4,5].map(n=>at(n)[2]));assert.ok(last.size>=4,[...last].join());assert.ok([...Array(30).keys()].some(n=>at(n)[2].startsWith('mantis-war-')));
 const brute=featuredSideJobs({issued:5,settled:5,mercenary:{reputation:25,conduct:['loud','loud','loud']}});assert.ok(!brute[0].brute&&!brute[0].combat&&!brute[0].plan,'the way back comes first');assert.equal(brute.length,3);
 assert.deepEqual(featuredSideJobs({issued:0,settled:0}).map(j=>j.id),['rook-warehouse']);
});
