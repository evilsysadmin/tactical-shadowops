import test from 'node:test';
import assert from 'node:assert/strict';
import {owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {SIDE_JOBS,sideJobOffers} from '../src/mercenarySideJobs.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {missionReport} from '../src/report.js';
import {levelById} from '../src/levels.js';
const key='tactical-shadowops:economy:v1';
const job=SIDE_JOBS.find(j=>j.id==='rook-docks-blackout');
const storage=(reputation=40)=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=s=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const report=(breakers,phase='won')=>missionReport({phase,agents:[],time:0,playerShots:0,alert:0,neutralized:0,blackouts:3,security:{breakers}});
test('the authored map contains the exact required device and the offer is reputation gated',()=>{
 assert.ok(levelById(job.scenario).security.breakers.some(b=>b.id===job.requiresBreaker.id));
 assert.equal(deploy(storage(34)).accepted,false);
 assert.ok(sideJobOffers(readEconomy(storage(35))).some(j=>j.id===job.id));
 assert.match(contractRequirements(job)[0],/Taller/);
});
test('past outages or the wrong disabled device cannot satisfy this contract',()=>{
 const id=job.requiresBreaker.id;
 for(const breakers of [[],[{id,hacked:false}],[{id:'another',hacked:true}]]){
  assert.equal(contractFulfilled(job,report(breakers)),false);
 }
 assert.equal(contractFulfilled(job,report([{id,hacked:true}])),true);
 assert.equal(contractFulfilled(job,report([{id,hacked:true}],'failed')),false);
});
test('a repaired outage preserves extracted loot but withholds payment and lowers reputation',()=>{
 const s=storage(),before=readEconomy(s),run=deploy(s);
 assert.equal(run.accepted,true);
 const result=settleEconomyRun(s,run.id,{...report([{id:job.requiresBreaker.id,hacked:false}]),funding:'salvage',salvage:[{group:'accessories',id:'optic',quantity:1}]},null,job);
 assert.equal(result.accepted,true);assert.equal(result.payment.total,0);
 assert.equal(result.record.balance,before.balance);
 assert.equal(result.record.mercenary.reputation,38);
 assert.equal(result.record.equipmentUnits.accessories.optic,(before.equipmentUnits.accessories.optic??0)+1);
});
test('a surviving outage pays once and permanently closes the contract',()=>{
 const s=storage(),start=readEconomy(s),run=deploy(s),r={...report([{id:job.requiresBreaker.id,hacked:true}]),funding:'salvage'};
 assert.equal(settleEconomyRun(s,run.id,r,null,job).payment.total,owed(start,job,r));
 assert.equal(settleEconomyRun(s,run.id,r,null,job).accepted,false);
 assert.ok(!sideJobOffers(readEconomy(s)).some(j=>j.id===job.id));
 assert.equal(deploy(s).accepted,false);
});
