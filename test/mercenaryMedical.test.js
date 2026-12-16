import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMercenaryMedical} from '../src/mercenaryMedical.js';
test('contract medical preview is idempotent and follows actual service identity',()=>{
 const wallet={mercenaryWounds:{Vega:60,Echo:10}};
 const agents=[{name:'Vega',hp:110,maxHp:110},{name:'Echo',hp:100,maxHp:100}];
 const first=applyMercenaryMedical(wallet,agents);
 assert.deepEqual(agents.map(a=>a.hp),[70,100]);
 assert.deepEqual(applyMercenaryMedical(wallet,agents),first);
 assert.deepEqual(wallet.mercenaryWounds,{Vega:60,Echo:10});
 agents[0].serviceId='op-recruit-1';
 applyMercenaryMedical(wallet,agents);
 assert.equal(agents[0].hp,110);
 assert.equal(applyMercenaryMedical({},agents)[0].hp,110);
});
