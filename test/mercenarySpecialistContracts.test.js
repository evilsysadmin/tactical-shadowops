import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {owed} from './owed.js';
import {jobExpenses} from '../src/jobExpenses.js';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {sideJobOffers,clientHistory} from '../src/mercenarySideJobs.js';
import {contractRequirements,contractFulfilled,unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
const key='tactical-shadowops:economy:v1';
const iris={id:'iris-consulate',scenario:'consulate-v1',requiresClean:true};
const cipher={id:'cipher-bank-intel',scenario:'bank-v1',requiresIntel:true};
const storage=(reputation=35)=>{const map=new Map([[key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation}})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const finish=(s,id,job,report)=>settleEconomyRun(s,id,{funding:'salvage',...report},null,job);
test('specialist contracts unlock independently at their reputation thresholds',()=>{
 for(const rep of [0,24,25,29,30,100]){
  const ids=sideJobOffers(readEconomy(storage(rep))).map(j=>j.id);
  assert.equal(ids.includes(iris.id),rep>=25);assert.equal(ids.includes(cipher.id),rep>=30);
 }
 assert.equal(deploy(storage(24),iris).accepted,false);
 assert.equal(deploy(storage(29),cipher).accepted,false);
});
test('Iris only pays for measured clean extraction, not successful extraction alone',()=>{
 const s=storage(),before=readEconomy(s);
 const first=deploy(s,iris);assert.equal(first.accepted,true);
 const fail=finish(s,first.id,iris,{success:true,clean:false,salvage:[{group:'accessories',id:'optic',quantity:1}]});
 assert.equal(fail.accepted,true);assert.equal(fail.payment.total,0);
 assert.equal(fail.record.balance,before.balance);
 assert.equal(fail.record.equipmentUnits.accessories.optic,(before.equipmentUnits.accessories.optic??0)+1);
 assert.equal(clientHistory(readEconomy(s),'Iris').completed,0);
 assert.equal(deploy(s,iris).accepted,false);
 const fresh=storage(),next=deploy(fresh,iris);assert.equal(next.accepted,true);
 assert.equal(finish(fresh,next.id,iris,{success:true,clean:true}).payment.total,owed({mercenary:{reputation:35}},SIDE_JOBS.find(j=>j.id===iris.id),{clean:true}));
 assert.equal(clientHistory(readEconomy(fresh),'Iris').completed,1);
});
test('Cipher pays only when additional intelligence was extracted and closes after either outcome',()=>{
 const s=storage(),first=deploy(s,cipher);
 assert.equal(finish(s,first.id,cipher,{success:true,intelSecured:false}).payment.total,0);
 assert.equal(deploy(s,cipher).accepted,false);
 const fresh=storage(),next=deploy(fresh,cipher);assert.equal(finish(fresh,next.id,cipher,{success:true,intelSecured:true}).payment.total,owed({mercenary:{reputation:35}},SIDE_JOBS.find(j=>j.id===cipher.id)));
 assert.equal(finish(fresh,next.id,cipher,{success:true,intelSecured:true}).accepted,false);
 assert.ok(!sideJobOffers(readEconomy(fresh)).some(j=>j.id===cipher.id));
 assert.equal(clientHistory(readEconomy(fresh),'Cipher').completed,1);
});
test('requirements fail closed for absent evidence and never pay after failed extraction',()=>{
 const both={requiresIntel:true,requiresClean:true};
 assert.equal(contractRequirements(both).length,2);
 assert.equal(unmetContractRequirements(both,{}).length,2);
 assert.equal(contractFulfilled(both,{success:true,clean:true,intelSecured:true}),true);
 assert.equal(contractFulfilled(both,{success:false,clean:true,intelSecured:true}),false);
 assert.equal(contractFulfilled(iris,{success:true}),false);
 assert.equal(contractFulfilled(cipher,{success:true}),false);
 assert.equal(contractFulfilled({}, {success:true}),true);
});
