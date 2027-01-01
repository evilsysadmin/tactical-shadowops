import test from 'node:test';
import assert from 'node:assert/strict';
import {askedPay,owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {SIDE_JOBS,sideJobOffers,sideJobQuote,sideJobClosure} from '../src/mercenarySideJobs.js';
import {contractRequirements,contractFulfilled} from '../src/mercenaryContractRequirements.js';
import {levelById} from '../src/levels.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const key='tactical-shadowops:economy:v1';
const linked=SIDE_JOBS.filter(j=>j.client!=='Ferran'&&j.requiresCompletedJob);
const storage=(reputation=100)=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const finish=(s,run,job,evidence)=>settleEconomyRun(s,run.id,{funding:'salvage',...evidence},null,job);
function evidence(job){
 return {success:true,clean:true,intelSecured:true,
  ...(job.requiresComputer?{downloadedComputers:[job.requiresComputer.id]}:{}),
  ...(job.requiresBreaker?{disabledBreakers:[job.requiresBreaker.id]}:{}),
  ...(job.rescue?{rescued:{id:job.rescue.id,hp:80}}:{}),...(job.siege?{siege:true}:{}),
  ...(job.plan?{plan:job.plan.kind}:{}),...(job.requiresNeutralized?{neutralized:job.requiresNeutralized}:{})};
}
function unlockPredecessor(s,job){
 if(!job.requiresCompletedJob)return;
 const predecessor=SIDE_JOBS.find(j=>j.id===job.requiresCompletedJob);
 unlockPredecessor(s,predecessor);
 const run=deploy(s,predecessor);assert.equal(run.accepted,true);
 assert.equal(finish(s,run,predecessor,evidence(predecessor)).accepted,true);
}
test('linked contracts are unique and refer to real different authored maps and devices',()=>{
 assert.equal(linked.length,14);
 assert.equal(new Set(SIDE_JOBS.map(j=>j.id)).size,SIDE_JOBS.length);
 for(const job of linked){
  const predecessor=SIDE_JOBS.find(j=>j.id===job.requiresCompletedJob);
  const level=levelById(job.scenario);
  assert.ok(predecessor&&level);
  if(!job.conflictGroup)assert.notEqual(job.scenario,predecessor.scenario);
  assert.ok(contractRequirements(job).length>=(job.siege||job.rescue?1:2));
  if(job.requiresComputer)assert.ok(level.security.computers.some(c=>c.id===job.requiresComputer.id));
  if(job.requiresBreaker)assert.ok(level.security.breakers.some(c=>c.id===job.requiresBreaker.id));
  if(job.requiresIntel)assert.ok(level.intel);
 }
});
test('reputation alone and a failed predecessor never unlock its continuation',()=>{
 for(const job of linked){
  const s=storage(),predecessor=SIDE_JOBS.find(j=>j.id===job.requiresCompletedJob);
  assert.equal(sideJobQuote(readEconomy(s),job.id),null);
  assert.equal(deploy(s,job).accepted,false);
  unlockPredecessor(s,predecessor);
  const run=deploy(s,predecessor);assert.equal(run.accepted,true);
  assert.equal(finish(s,run,predecessor,{success:false}).accepted,true);
  assert.equal(sideJobQuote(readEconomy(s),job.id),null);
  assert.equal(deploy(s,job).accepted,false);
 }
});
test('successful predecessor unlocks a distinct one-shot contract with measured objectives',()=>{
 for(const job of linked){
  const s=storage(),predecessor=SIDE_JOBS.find(j=>j.id===job.requiresCompletedJob);
  unlockPredecessor(s,predecessor);
  const run=deploy(s,predecessor);assert.equal(run.accepted,true);
  assert.equal(finish(s,run,predecessor,evidence(predecessor)).accepted,true);
  assert.ok(sideJobOffers(readEconomy(s)).some(j=>j.id===job.id));
  assert.equal(sideJobQuote(readEconomy(s),job.id).fee,askedPay(readEconomy(s),job));
  const proof=evidence(job);
  assert.equal(contractFulfilled(job,proof),true);
  for(const field of ['downloadedComputers','disabledBreakers',...(job.requiresClean?['clean']:[]),...(job.requiresIntel?['intelSecured']:[])]){
   if(Object.hasOwn(proof,field))assert.equal(contractFulfilled(job,{...proof,[field]:undefined}),false,job.id+' '+field);
  }
  const start=readEconomy(s),next=deploy(s,job);assert.equal(next.accepted,true);
  assert.equal(finish(s,next,job,proof).payment.total,owed(start,job,proof));
  assert.equal(sideJobClosure(readEconomy(s),job.id).success,true);
  assert.equal(deploy(s,job).accepted,false);
  assert.equal(deploy(s,predecessor).accepted,false);
 }
});
