import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentUse,recordEquipmentUse,missionEquipmentUse} from '../src/equipmentUse.js';
import {makeSim,MAP} from '../src/sim.js';
test('slot use is independent, JSON-safe and ignores unknown slots or invalid old counters',()=>{
 const a={name:'Vega'};
 assert.deepEqual(equipmentUse(a),{primary:0,secondary:0});
 assert.equal(recordEquipmentUse(a,'primary'),true);
 assert.equal(recordEquipmentUse(a,'secondary'),true);
 assert.equal(recordEquipmentUse(a,'primary'),true);
 assert.equal(recordEquipmentUse(a,'other'),false);
 assert.deepEqual(missionEquipmentUse([JSON.parse(JSON.stringify(a)),{name:'Echo'}]),{Vega:{primary:2,secondary:1}});
 assert.deepEqual(equipmentUse({equipmentUse:{primary:-1,secondary:'2'}}),{primary:0,secondary:0});
});
test('committed simulation use survives save and restore while a preview records nothing',()=>{
 const g=makeSim(MAP,{mode:'turns'}),a=g.state.agents[0];
 Object.assign(a,{x:2.5,y:4.5});
 g.state.guards[0].hp=40;
 g.previewAttack(0);
 assert.deepEqual(equipmentUse(a),{primary:0,secondary:0});
 assert.ok(g.attack(0,'burst'));
 assert.equal(equipmentUse(a).primary,a.record.shots);
 assert.ok(equipmentUse(a).primary>0);
 const saved=g.snapshot(),restored=makeSim(MAP,{mode:'turns'});
 assert.equal(restored.restore(saved),true);
 assert.deepEqual(equipmentUse(restored.state.agents[0]),equipmentUse(a));
 assert.deepEqual(equipmentUse(makeSim(MAP).state.agents[0]),{primary:0,secondary:0});
});
