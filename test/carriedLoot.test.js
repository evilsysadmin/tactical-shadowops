import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {carriedLoot} from '../src/carriedLootView.js';
import {collectedSalvage} from '../src/missionSalvage.js';
test('recovered equipment appears only in the collecting operative inventory and survives reload',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],b=sim.state.agents[1],g=sim.state.guards[0];
 Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down'});
 assert.deepEqual(carriedLoot(sim.state,a),[]);
 assert.ok(sim.searchBody(0));
 const items=carriedLoot(sim.state,a);assert.equal(items.length,1);assert.equal(items[0].quantity,1);
 assert.deepEqual(carriedLoot(sim.state,b),[]);
 assert.equal(collectedSalvage(sim.state).length,1);
 const restored=makeSim(MAP,{mode:'turns'});assert.ok(restored.restore(sim.snapshot()));
 assert.deepEqual(carriedLoot(restored.state,restored.state.agents[0]),items);
 assert.deepEqual(carriedLoot(restored.state,restored.state.agents[1]),[]);
 assert.ok(sim.undo());assert.deepEqual(carriedLoot(sim.state,a),[]);
});
test('legacy unattributed loot is not falsely assigned to an operative',()=>{
 const state={guards:[{hp:0,searched:true,salvageRecovered:true,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:1}]}]};
 assert.deepEqual(carriedLoot(state,{name:'Vega'}),[]);
 assert.equal(collectedSalvage(state).length,1);
});
