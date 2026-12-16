import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteMercenaryTreatment,treatMercenary,beginEconomyRun} from '../src/economy.js';
import {applyMercenaryMedical} from '../src/mercenaryMedical.js';
import {commitRosterReplacement} from '../src/operativeRoster.js';
const storage=(balance=100)=>{
 const data=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance,issued:1,settled:1,mercenaryWounds:{Vega:60,Echo:15}})]]);
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
};
test('clinic commits credits and medical deficit together and rejects replay',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.ok(q.ok);assert.equal(q.cost,40);
 const result=treatMercenary(s,'Vega',q);
 assert.ok(result.accepted);assert.equal(result.healed,40);assert.equal(readEconomy(s).balance,60);
 assert.deepEqual(readEconomy(s).mercenaryWounds,{Vega:0,Echo:15});
 assert.equal(treatMercenary(s,'Vega',q).accepted,false);
 const agents=[{name:'Vega',hp:100,maxHp:100},{name:'Echo',hp:100,maxHp:100}];
 applyMercenaryMedical(readEconomy(s),agents);assert.deepEqual(agents.map(a=>a.hp),[100,100]);
});
test('clinic rejects stale quotes, insufficient funds, active runs and failed storage',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.equal(treatMercenary(s,'Vega',{...q,cost:1}).reason,'stale');
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(treatMercenary(bad,'Vega',q).reason,'storage');
 assert.equal(readEconomy(s).balance,100);assert.equal(readEconomy(s).mercenaryWounds.Vega,60);
 assert.equal(quoteMercenaryTreatment(storage(39),'Vega').reason,'funds');
 assert.ok(beginEconomyRun(s));
 assert.equal(treatMercenary(s,'Vega',q).reason,'active-run');
});
test('fallen identities cannot be treated and replacements do not inherit wounds',()=>{
 const s=storage(),q=quoteMercenaryTreatment(s,'Vega');
 assert.ok(commitRosterReplacement(s,0,['Vega'],'test operation').ok);
 assert.equal(treatMercenary(s,'Vega',q).reason,'inactive-operative');
 assert.equal(quoteMercenaryTreatment(s,'op-vega-2').reason,'healthy');
 assert.equal(readEconomy(s).balance,100);
});
