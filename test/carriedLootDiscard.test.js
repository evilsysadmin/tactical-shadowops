import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {carriedLoot} from '../src/carriedLootView.js';
import {collectedSalvage,collectedWeaponConditions} from '../src/missionSalvage.js';
test('abandoning loose recovered gear removes the item and its matching condition from extraction',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId??a.name,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:2}],recoveredWeaponConditions:[{model:'sidearm',condition:30},{model:'sidearm',condition:70}]});
 assert.equal(sim.previewDiscardLoot('weapons','sidearm',1).ok,false);
 assert.equal(sim.discardLoot('weapons','sidearm',0),true);
 assert.equal(carriedLoot(sim.state,a)[0].quantity,1);
 assert.deepEqual(collectedSalvage(sim.state),[{group:'weapons',id:'sidearm',quantity:1}]);
 assert.deepEqual(collectedWeaponConditions(sim.state),[{model:'sidearm',condition:30}]);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(collectedSalvage(fresh.state),collectedSalvage(sim.state));
 assert.ok(sim.undo());assert.equal(carriedLoot(sim.state,a)[0].quantity,2);
});
test('equipped recovered objects cannot be abandoned by the loose-item action',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId??a.name,recoveredEquipment:[{group:'accessories',id:'optic',quantity:1}]});
 a.loadout.slots.primary.accessory='optic';a.loadout.slots.primary.lootAccessory={guard:0,id:'optic'};
 assert.equal(sim.previewDiscardLoot('accessories','optic',0).ok,false);
 assert.equal(sim.discardLoot('accessories','optic',0),false);
 assert.equal(collectedSalvage(sim.state)[0].quantity,1);
});
