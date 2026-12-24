import test from 'node:test';
import assert from 'node:assert/strict';
import {enemyGameDamage} from '../src/enemyGameDamage.js';
import {weaponDefinition} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
test('hostile game damage follows the carried model, preserving the legacy baseline',()=>{
 const guard=id=>({inventory:{equipment:[{group:'weapons',id,quantity:1}]}});
 assert.equal(enemyGameDamage(guard('sidearm')),20);
 assert.equal(enemyGameDamage(guard('mp5')),Math.round(weaponDefinition('mp5').damage*2/3));
 assert.notEqual(enemyGameDamage(guard('mp5')),enemyGameDamage(guard('sidearm')));
 assert.equal(enemyGameDamage({}),20);
 assert.equal(enemyGameDamage(guard('invalid')),20);
});
test('simulation uses the same carried weapon for damage and body search',()=>{
 const sim=makeSim(MAP),a=sim.state.agents[0],g=sim.state.guards[0];sim.state.combatRollSeed=11848;
 Object.assign(g,{x:3.2,y:1.5,engaged:true,inventory:{equipment:[{group:'weapons',id:'mp5',quantity:1}],rounds:2,keycards:0,medkits:0}});
 sim.state.guards=[g];sim.state.paused=false;
 const before=a.hp;sim.tick(.1);
 assert.equal(before-a.hp,enemyGameDamage(g));
 Object.assign(g,{hp:0,mode:'down'});
 assert.deepEqual(sim.previewSearch(0).salvage,g.inventory.equipment);
 assert.ok(sim.searchBody(0));assert.equal(g.recoveredObjects[0].id,'mp5');assert.equal(g.recoveredObjects[0].owner,a.serviceId??a.name);
});
