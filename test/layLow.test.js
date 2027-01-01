import test from 'node:test';
import assert from 'node:assert/strict';
import {layLowHeat,layLowLine,layLowPrice,LAY_LOW_COOLS} from '../src/layLow.js';
import {layLowNight,readEconomy,ECONOMY_KEY} from '../src/economy.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v)};};
test('a quiet night cools every city and forgets the ones that go cold',()=>{
 const after=layLowHeat({Barcelona:20,Madrid:60,Paris:LAY_LOW_COOLS});
 assert.equal(after.Barcelona,undefined);
 assert.equal(after.Madrid,60-LAY_LOW_COOLS);
 assert.equal(after.Paris,undefined);
 assert.deepEqual(layLowHeat({}),{});
});
test('the night reads differently depending on what heat remains',()=>{
 assert.match(layLowLine({},{}),/Nada que enfriar/);
 assert.match(layLowLine({Barcelona:90},{Barcelona:62}),/sigue caliente/);
 assert.match(layLowLine({Barcelona:20},{}),/casi nadie pregunta/);
});
test('laying low with nothing to cool is a quiet no-op',()=>{
 const r=layLowNight(storage());
 assert.equal(r.accepted,false);
 assert.match(r.line,/Nada que enfriar/);
});
test('hiding costs more the hotter it is, and nobody hides on credit',()=>{
 assert.equal(layLowPrice({}),0);assert.ok(layLowPrice({Madrid:90})>layLowPrice({Madrid:20}));
 const set=balance=>{const st=storage(),r=readEconomy(st);st.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,...r,balance,mercenary:{...r.mercenary,heat:{Madrid:60}}}));return st;};
 const rich=set(500),cost=layLowPrice({Madrid:60}),done=layLowNight(rich);
 assert.equal(done.accepted,true);assert.equal(readEconomy(rich).balance,500-cost);assert.equal(readEconomy(rich).mercenary.heat.Madrid,60-LAY_LOW_COOLS);
 const poor=set(cost-1);assert.equal(layLowNight(poor).accepted,false);assert.equal(readEconomy(poor).mercenary.heat.Madrid,60);
});
