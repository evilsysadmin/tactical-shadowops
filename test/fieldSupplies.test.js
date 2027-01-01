import test from 'node:test';
import assert from 'node:assert/strict';
import {SUPPLIES,applySupplies,evenSupplies,moveSupply,normalizeSupplies,suppliesLeft} from '../src/fieldSupplies.js';
import {ECONOMY_KEY,changeSupply,readEconomy} from '../src/economy.js';
test('the cupboard is shared out and never grows',()=>{
 assert.ok(evenSupplies(null));let s=moveSupply(null,0,'medkit',1);assert.deepEqual(s.map(r=>r.medkit),[2,0],'it comes off the mate');assert.equal(moveSupply(s,0,'medkit',1),null);
 s=moveSupply(s,0,'medkit',-1);assert.equal(suppliesLeft(s,'medkit'),1);s=moveSupply(s,1,'medkit',1);assert.ok(evenSupplies(s));
 assert.equal(moveSupply(s,2,'medkit',1),null);assert.equal(moveSupply(s,0,'bazooka',1),null);
 for(const bad of [[{medkit:9},{medkit:0}],[{lure:-1},{lure:1}],'x',[{}]])assert.ok(evenSupplies(bad));
 for(const id of Object.keys(SUPPLIES)){let t=null;for(let i=0;i<20;i++)t=moveSupply(t,i%2,id,1)??t;const n=normalizeSupplies(t);assert.ok(n[0][id]+n[1][id]<=SUPPLIES[id].pool);}
});
test('the share is saved and goes out with the crew',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};assert.ok(changeSupply(store,1,'lure',1).accepted);assert.ok(m.has(ECONOMY_KEY));
 const agents=[0,1].map(()=>({loadout:{}}));applySupplies(agents,readEconomy(store).supplies);assert.deepEqual(agents.map(a=>a.lures),[1,3]);assert.deepEqual(agents.map(a=>a.loadout.medkits),[1,1]);
});
