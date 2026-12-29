import test from 'node:test';
import assert from 'node:assert/strict';
import {owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {SIDE_JOBS,sideJobOffers,sideJobQuote,sideJobConflict,sideJobConflictWarning,sideJobClosure,clientHistory} from '../src/mercenarySideJobs.js';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,acceptSideJobAdvance,cancelSideJobAdvance,recoverLostContract} from '../src/economy.js';
import {sideJobSaveMatches,resolveSideJobSelection} from '../src/mercenaryMissionContext.js';
import {levelById} from '../src/levels.js';
const key='tactical-shadowops:economy:v1';
const pair=SIDE_JOBS.filter(j=>j.conflictGroup==='disputed-file');
const storage=()=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:2,settled:2,mercenary:{reputation:100,clients:{Mantis:{attempts:1,completed:1,recent:[]},Cipher:{attempts:1,completed:1,recent:[]}}}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,j)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
const proof=j=>({success:true,funding:'salvage',clean:true,intelSecured:true,downloadedComputers:j.requiresComputer?[j.requiresComputer.id]:[]});
const offers=w=>sideJobOffers(w).filter(j=>j.conflictGroup==='disputed-file').map(j=>j.id);
test('both incompatible offers are available before commitment and use real distinct requirements',()=>{
 const s=storage(),before=readEconomy(s);
 assert.equal(pair.length,2);
 assert.deepEqual(offers(before),pair.map(j=>j.id));
 assert.equal(pair[0].scenario,pair[1].scenario);
 assert.ok(levelById(pair[0].scenario).security.computers.some(c=>c.id===pair[0].requiresComputer.id));
 assert.ok(levelById(pair[1].scenario).intel);
 for(const j of pair){
  assert.ok(sideJobQuote(before,j.id));
  assert.match(sideJobConflictWarning(j.id),/permanentemente/);
  assert.equal(sideJobConflict(before,j.id).chosen,null);
 }
 assert.deepEqual(readEconomy(s),before);
});
test('successful deployment commits only once and resume remains valid for either choice',()=>{
 for(const chosen of pair){
  const rival=pair.find(j=>j!==chosen),s=storage(),start=readEconomy(s),run=deploy(s,chosen);
  assert.equal(run.accepted,true);
  let w=readEconomy(s);
  assert.deepEqual(offers(w),[]);
  assert.equal(sideJobConflict(w,rival.id).chosen,chosen.id);
  assert.equal(sideJobQuote(w,rival.id),null);
  assert.equal(deploy(s,rival).accepted,false);
  assert.equal(deploy(s,chosen).accepted,false);
  const selection=resolveSideJobSelection(new URLSearchParams('sidejob='+chosen.id),chosen.scenario,SIDE_JOBS);
  assert.equal(sideJobSaveMatches({sideJobId:chosen.id,scenario:chosen.scenario,economyRun:run.id},selection,w),true);
  assert.equal(settleEconomyRun(s,run.id,proof(chosen),null,chosen).payment.total,owed(start,chosen,proof(chosen)));
  w=readEconomy(s);
  assert.equal(sideJobClosure(w,chosen.id).success,true);
  assert.equal(sideJobClosure(w,rival.id),null);
  assert.equal(clientHistory(w,rival.client).attempts,1);
  assert.equal(deploy(s,rival).accepted,false);
 }
});
test('failure, lost-save recovery and later free work never reopen a competing offer',()=>{
 for(const settle of [true,false]){
  const [chosen,rival]=pair,s=storage(),run=deploy(s,chosen);
  assert.equal(run.accepted,true);
  if(settle)assert.equal(settleEconomyRun(s,run.id,{success:false,funding:'salvage'},null,chosen).accepted,true);
  if(!settle){assert.equal(beginEconomyRun(s),null);assert.equal(recoverLostContract(s,run.id).accepted,true);}
  const free=beginEconomyRun(s);assert.ok(free);
  assert.equal(settleEconomyRun(s,free,{success:true,funding:'salvage'}).accepted,true);
  const w=readEconomy(s);
  assert.equal(sideJobConflict(w,rival.id).chosen,chosen.id);
  assert.deepEqual(offers(w),[]);
  assert.equal(deploy(s,rival).accepted,false);
  assert.equal(deploy(s,chosen).accepted,false);
 }
});
test('advance alone does not commit exclusivity; cancellation or failed storage keeps both offers',()=>{
 const [chosen]=pair,s=storage(),before=readEconomy(s);
 assert.equal(acceptSideJobAdvance(s,chosen.id,before.issued).accepted,true);
 assert.equal(sideJobConflict(readEconomy(s),chosen.id).chosen,null);
 assert.equal(cancelSideJobAdvance(s).accepted,true);
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(deploy(blocked,chosen).accepted,false);
 assert.equal(sideJobConflict(readEconomy(s),chosen.id).chosen,null);
 assert.deepEqual(offers(readEconomy(s)),pair.map(j=>j.id));
});
