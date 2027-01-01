import test from 'node:test';
import assert from 'node:assert/strict';
import {layLowHeat,layLowLine,LAY_LOW_COOLS} from '../src/layLow.js';
import {layLowNight} from '../src/economy.js';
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
