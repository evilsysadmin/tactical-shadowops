import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMercenaryMedical,mercenaryTreatmentQuote} from '../src/mercenaryMedical.js';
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

test('clinic charges only outstanding recovery, not raw extraction damage',()=>{
 const wallet={issued:1,settled:1,balance:100,mercenaryWounds:{Vega:60,Echo:15}};
 assert.deepEqual(mercenaryTreatmentQuote(wallet,'Vega',100),{ok:true,reason:null,id:'Vega',issued:1,deficit:60,maxHp:100,hp:60,missing:40,cost:40});
 assert.equal(mercenaryTreatmentQuote(wallet,'Echo',100).reason,'healthy');
 assert.equal(mercenaryTreatmentQuote({...wallet,balance:39},'Vega',100).reason,'funds');
 assert.equal(mercenaryTreatmentQuote({...wallet,issued:2},'Vega',100).reason,'active-run');
 assert.equal(mercenaryTreatmentQuote(wallet,'unknown',100).reason,'invalid');
 assert.equal(mercenaryTreatmentQuote({...wallet,mercenaryWounds:{Vega:100}},'Vega',100).cost,65);
});
