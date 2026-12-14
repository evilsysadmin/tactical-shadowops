import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {transferRecoveredPlan} from '../src/carriedLootTransfer.js';
import {carriedLoot} from '../src/carriedLoot.js';
import {collectedSalvage,collectedWeaponConditions,makeRecoveredObjects} from '../src/missionSalvage.js';

const fixture=()=>{
 const sim=makeSim(MAP,{mode:'turns'}),[a,b]=sim.state.agents,g=sim.state.guards[0];
 Object.assign(b,{x:a.x+.1,y:a.y});
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredObjects:makeRecoveredObjects(0,a.serviceId??a.name,[{group:'weapons',id:'sidearm',quantity:2}],[{model:'sidearm',condition:21},{model:'sidearm',condition:79}])});
 return {sim,a,b,g};
};
test('transfer changes the owner of the same object and survives save and undo',()=>{
 const {sim,a,b,g}=fixture(),before=JSON.stringify(g.recoveredObjects),uid=g.recoveredObjects[1].uid,ap=a.ap;
 const plan=sim.previewTransferLoot('weapons','sidearm',1,0);assert.ok(plan.ok);
 assert.equal(JSON.stringify(g.recoveredObjects),before);
 assert.ok(sim.transferLoot('weapons','sidearm',1,0));
 assert.equal(a.ap,ap-1);assert.equal(g.recoveredObjects[1].uid,uid);assert.equal(g.recoveredObjects[1].condition,79);
 assert.equal(carriedLoot(sim.state,a)[0].quantity,1);assert.equal(carriedLoot(sim.state,b)[0].quantity,1);
 assert.equal(collectedSalvage(sim.state)[0].quantity,2);assert.equal(collectedWeaponConditions(sim.state).length,2);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.state.guards[0].recoveredObjects,g.recoveredObjects);
 assert.ok(sim.undo());assert.equal(JSON.stringify(sim.state.guards[0].recoveredObjects),before);
});
test('equipped objects, missing recipients and overloaded recipients are protected',()=>{
 const {sim,a,b,g}=fixture(),before=JSON.stringify(g.recoveredObjects);
 a.loadout.slots.primary.lootWeapon={guard:0,id:'sidearm'};
 a.loadout.slots.secondary.lootWeapon={guard:0,id:'sidearm'};
 assert.equal(transferRecoveredPlan(sim.state,a,b,'weapons','sidearm').reason,'not-owned');
 delete a.loadout.slots.secondary.lootWeapon;
 assert.equal(transferRecoveredPlan(sim.state,a,a,'weapons','sidearm').reason,'recipient');
 b.loadout.medkits=100;
 assert.equal(transferRecoveredPlan(sim.state,a,b,'weapons','sidearm').reason,'capacity');
 assert.equal(JSON.stringify(g.recoveredObjects),before);
});
test('legacy recovery migrates on transfer without duplicate extraction',()=>{
 const {sim,a,b,g}=fixture();delete g.recoveredObjects;
 g.recoveredBy=a.serviceId??a.name;g.recoveredEquipment=[{group:'accessories',id:'optic',quantity:1}];
 assert.ok(sim.transferLoot('accessories','optic',1,0));
 assert.equal(g.recoveredEquipment,undefined);
 assert.equal(g.recoveredObjects[0].owner,b.serviceId??b.name);
 assert.equal(collectedSalvage(sim.state)[0].quantity,1);
});
