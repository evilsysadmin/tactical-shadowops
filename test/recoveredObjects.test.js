import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeRecoveredObjects,collectedSalvage,collectedWeaponConditions,ownedRecoveredEntries} from '../src/missionSalvage.js';
import {carriedLoot} from '../src/carriedLoot.js';
import {discardLootPlan} from '../src/carriedLootDiscard.js';
test('new searches persist individual ownership rather than a second mutable count ledger',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down'});
 assert.ok(sim.searchBody(0));assert.ok(g.recoveredObjects.length);
 assert.equal(g.recoveredEquipment,undefined);
 assert.ok(g.recoveredObjects.every(o=>o.owner===(a.serviceId??a.name)));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.state.guards[0].recoveredObjects,g.recoveredObjects);
 assert.deepEqual(collectedSalvage(fresh.state),collectedSalvage(sim.state));
});
test('individual records from one source can represent different owners and discard only matching objects',()=>{
 const objects=makeRecoveredObjects(0,'Vega',[{group:'accessories',id:'optic',quantity:2}]);objects[1].owner='Echo';
 const g={hp:0,searched:true,salvageRecovered:true,recoveredObjects:objects},state={phase:'active',guards:[g]};
 const a={name:'Vega',hp:100,loadout:{slots:{}}},b={name:'Echo',hp:100,loadout:{slots:{}}};
 assert.equal(carriedLoot(state,a)[0].quantity,1);assert.equal(carriedLoot(state,b)[0].quantity,1);
 const p=discardLootPlan(state,a,'accessories','optic');assert.ok(p.ok);assert.deepEqual(p.objects,[objects[1]]);
 g.recoveredObjects=p.objects;assert.deepEqual(carriedLoot(state,a),[]);assert.equal(collectedSalvage(state)[0].quantity,1);
 g.recoveredObjects=[];g.recoveredEquipment=[{group:'accessories',id:'optic',quantity:5}];assert.deepEqual(collectedSalvage(state),[]);
});
test('malformed explicit identities never fall back to legacy stock',()=>{
 const objects=makeRecoveredObjects(0,'Vega',[{group:'accessories',id:'optic',quantity:1}]);
 const g={hp:0,searched:true,salvageRecovered:true,recoveredObjects:[objects[0],objects[0]],recoveredEquipment:[{group:'accessories',id:'optic',quantity:5}],recoveredBy:'Vega'};
 assert.deepEqual(ownedRecoveredEntries(g,'Vega'),[]);assert.deepEqual(collectedSalvage({guards:[g]}),[]);
 assert.deepEqual(collectedWeaponConditions({guards:[g]}),[]);
});
