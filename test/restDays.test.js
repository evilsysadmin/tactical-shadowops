import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,restCrew} from '../src/economy.js';
import {REST_COOLS,REST_HEALS,REST_HOURS,REST_PRICE,restQuote} from '../src/restDays.js';
const store=extra=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:5,settled:5,clock:10,mercenary:{reputation:20},...extra})]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const hurt={mercenaryWounds:{Vega:50,Echo:10},mercenaryInjuries:{Vega:{arms:2},Echo:{legs:1}},mercenary:{reputation:20,heat:{Barcelona:40,Marsella:5}}};
test('two days indoors mend, cool the streets, cost money and run the clock',()=>{
 const s=store(hurt);assert.ok(restCrew(s,10).accepted);const w=readEconomy(s);
 assert.equal(w.balance,100-REST_PRICE);assert.equal(w.clock,10+REST_HOURS);assert.equal(w.mercenaryWounds.Vega,50-REST_HEALS);assert.ok(!w.mercenaryWounds.Echo);
 assert.deepEqual(w.mercenaryInjuries,{Vega:{arms:1}});assert.deepEqual(w.mercenary.heat,{Barcelona:40-REST_COOLS});assert.equal(w.mercenary.reputation,20);
 assert.equal(restCrew(s,10).reason,'stale');assert.ok(restCrew(s,w.clock).accepted);assert.equal(restCrew(s,w.clock+REST_HOURS).reason,'funds');assert.equal(readEconomy(s).balance,100-2*REST_PRICE);
});
test('nobody rests without a reason, and whoever was in a hurry does not wait',()=>{
 assert.equal(restCrew(store({}),10).reason,'rested');assert.equal(restQuote({...readEconomy(store(hurt)),issued:6}).reason,'active-run');
 const s=store({...hurt,rush:{id:'rook-docks',since:0,hours:20}});assert.equal(readEconomy(s).rush.id,'rook-docks');assert.ok(restCrew(s,10).accepted);const w=readEconomy(s);assert.notEqual(w.rush?.id,'rook-docks');assert.ok(w.rush.gone.some(g=>g.id==='rook-docks'));
});
