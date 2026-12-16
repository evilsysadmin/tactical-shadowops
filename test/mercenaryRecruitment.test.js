import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteRecruitment,hireRecruit} from '../src/economy.js';
const setup=fields=>{
 const map=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,...fields})]]);
 const storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
 return {storage,map};
};
test('signing debits one fee and persists a distinct mercenary without touching gear',()=>{
 const {storage,map}=setup({balance:200}),before=readEconomy(storage);
 const {cost}=quoteRecruitment(storage,'marea');assert.equal(cost,70);
 const result=hireRecruit(storage,'marea',quoteRecruitment(storage,'marea'));
 assert.ok(result.accepted);assert.equal(result.hire.serviceId,'merc-marea');
 const reread=readEconomy(storage);
 assert.equal(reread.balance,130);
 assert.deepEqual(reread.recruitment.hired,[{id:'marea',serviceId:'merc-marea',signedAfterRun:0}]);
 assert.deepEqual(reread.weaponInstances,before.weaponInstances);
 assert.equal(reread.issued,before.issued);
 const raw=map.get(ECONOMY_KEY);
 assert.equal(hireRecruit(storage,'marea',quoteRecruitment(storage,'marea')).reason,'already-hired');
 assert.equal(map.get(ECONOMY_KEY),raw);
 assert.ok(hireRecruit(storage,'lince',quoteRecruitment(storage,'lince')).accepted);
 assert.equal(readEconomy(storage).balance,75);
 assert.deepEqual(readEconomy(storage).recruitment.hired.map(row=>row.serviceId),['merc-marea','merc-lince']);
});
test('unknown, in-mission, unfunded, stale or corrupt recruiting writes nothing',()=>{
 for(const [fields,id,transform,reason] of [
  [{},'constructor',q=>q,'unknown-contact'],
  [{issued:1,settled:0},'bruma',q=>q,'deployed'],
  [{balance:10},'bruma',q=>q,'funds'],
  [{},'bruma',q=>({...q,cost:q.cost-1}),'stale'],
  [{recruitment:{version:1,hired:[{id:'bruma',serviceId:'Echo',signedAfterRun:0}]}},'bruma',q=>q,'invalid-roster'],
 ]){
  const {storage,map}=setup(fields),raw=map.get(ECONOMY_KEY);
  assert.equal(hireRecruit(storage,id,transform(quoteRecruitment(storage,id))).reason,reason);
  assert.equal(map.get(ECONOMY_KEY),raw);
 }
});
test('a failed wallet write preserves the credits, identity and ability to retry',()=>{
 const {storage,map}=setup({}),raw=map.get(ECONOMY_KEY),quote=quoteRecruitment(storage,'lince');
 assert.equal(hireRecruit({...storage,setItem(){throw Error('quota');}},'lince',quote).reason,'storage');
 assert.equal(map.get(ECONOMY_KEY),raw);
 assert.equal(readEconomy(storage).balance,100);
 assert.ok(hireRecruit(storage,'lince',quote).accepted);
});

test('expanded catalog uses the existing atomic hiring contract and stable service identities',()=>{
 const {storage}=setup({balance:300});
 for(const [id,fee] of [['sable',65],['brick',60],['lumen',70]]){
  const quote=quoteRecruitment(storage,id);assert.equal(quote.cost,fee);
  const result=hireRecruit(storage,id,quote);assert.ok(result.accepted);assert.equal(result.hire.serviceId,'merc-'+id);
  assert.equal(quoteRecruitment(storage,id).reason,'already-hired');
 }
 const wallet=readEconomy(storage);assert.equal(wallet.balance,105);
 assert.deepEqual(wallet.recruitment.hired.map(row=>row.serviceId),['merc-sable','merc-brick','merc-lumen']);
});
