import test from 'node:test';
import assert from 'node:assert/strict';
import {jobExpenses} from '../src/jobExpenses.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {SIDE_JOBS,sideJobOffers} from '../src/mercenarySideJobs.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {missionReport} from '../src/report.js';
import {levelById} from '../src/levels.js';
const key='tactical-shadowops:economy:v1',job=SIDE_JOBS.find(j=>j.id==='cipher-hotel-recon');
const storage=(reputation=40)=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=s=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const report=(computers,{phase='won',shots=0,compromised=false}={})=>({...missionReport({phase,agents:[],time:0,playerShots:shots,alert:0,neutralized:0,compromised,security:{computers,patrolsRevealed:true}}),funding:'salvage'});
test('reconnaissance contract targets an existing computer and requires reputation',()=>{
 assert.ok(levelById(job.scenario).security.computers.some(c=>c.id===job.requiresComputer.id));
 assert.equal(deploy(storage(34)).accepted,false);
 assert.ok(sideJobOffers(readEconomy(storage(35))).some(j=>j.id===job.id));
 assert.equal(contractRequirements(job).length,2);
});
test('generic patrol revelation, wrong device and unextracted data are insufficient',()=>{
 const id=job.requiresComputer.id;
 for(const computers of [[],[{id,hacked:false}],[{id:'other',hacked:true}]]){
  assert.equal(contractFulfilled(job,report(computers)),false);
 }
 assert.equal(contractFulfilled(job,report([{id,hacked:true}],{phase:'failed'})),false);
 assert.equal(contractFulfilled(job,report([{id,hacked:true}])),true);
});
test('a noisy extraction with the data preserves loot but does not pay',()=>{
 const s=storage(),before=readEconomy(s),run=deploy(s);
 assert.equal(run.accepted,true);
 const r={...report([{id:job.requiresComputer.id,hacked:true}],{shots:1}),salvage:[{group:'accessories',id:'optic',quantity:1}]};
 const result=settleEconomyRun(s,run.id,r,null,job);
 assert.equal(result.accepted,true);
 assert.equal(result.payment.total,0);
 assert.equal(result.record.balance,before.balance);
 assert.equal(result.record.equipmentUnits.accessories.optic,(before.equipmentUnits.accessories.optic??0)+1);
 assert.equal(result.record.mercenary.reputation,38);
});
test('clean extraction with the exact data pays once, even without neutralizations',()=>{
 const s=storage(),run=deploy(s),r=report([{id:job.requiresComputer.id,hacked:true}]);
 assert.equal(r.neutralized,0);
 assert.equal(settleEconomyRun(s,run.id,r,null,job).payment.total,1120-jobExpenses({id:'cipher-hotel-recon',scenario:'hotel-v1',pay:1120}).total);
 assert.equal(settleEconomyRun(s,run.id,r,null,job).accepted,false);
 assert.ok(!sideJobOffers(readEconomy(s)).some(j=>j.id===job.id));
 assert.equal(deploy(s).accepted,false);
});
