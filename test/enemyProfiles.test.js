import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemyProfile,ENEMY_PROFILES} from '../src/enemyProfiles.js';
import {guardSalvage,collectedSalvage} from '../src/missionSalvage.js';
import {makeSim,MAP} from '../src/sim.js';
import {makeOperation} from '../src/operation.js';
test('enemy profiles are deterministic independent instances, with explicit inventories',()=>{
 assert.equal(ENEMY_PROFILES.length,4);
 for(let i=0;i<20;i++){
  const a=createEnemyProfile(i),b=createEnemyProfile(i);
  assert.deepEqual(a,b);assert.equal(a.profile.level,i%4+1);
  a.inventory.equipment.length=0;assert.ok(b.inventory.equipment.length);
  assert.deepEqual(guardSalvage(i),b.inventory.equipment);
 }
 assert.equal(createEnemyProfile(-1),null);
});
test('body search transfers only actual carried items, never the default profile loot',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down',inventory:{equipment:[{group:'weapons',id:'mp5',quantity:1}],rounds:2,keycards:0,medkits:0}});
 const before=a.loadout.reserve,plan=sim.previewSearch(0);
 assert.deepEqual(plan.salvage,g.inventory.equipment);assert.equal(plan.rounds,2);assert.equal(plan.keycard,false);
 assert.ok(sim.searchBody(0));assert.equal(a.loadout.reserve,before+2);assert.equal(sim.state.keycards,0);
 assert.deepEqual(g.inventory.equipment,[]);assert.deepEqual(collectedSalvage(sim.state),[{group:'weapons',id:'mp5',quantity:1}]);
 assert.equal(sim.searchBody(0),false);
 const restored=makeSim(MAP,{mode:'turns'});assert.ok(restored.restore(sim.snapshot()));
 assert.deepEqual(collectedSalvage(restored.state),collectedSalvage(sim.state));
});
test('an explicitly empty inventory does not mint legacy loot',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{x:a.x+.2,y:a.y,hp:0,mode:'down',inventory:{equipment:[],rounds:0,keycards:0,medkits:0}});
 const before=a.loadout.reserve;assert.ok(sim.searchBody(0));
 assert.equal(a.loadout.reserve,before);assert.equal(sim.state.keycards,0);assert.deepEqual(collectedSalvage(sim.state),[]);
});

test('reinforced operation assigns equipment by the actual reinforcement role, not guard index',()=>{
 const normal=makeOperation(4821,{mode:'turns'}),hard=makeOperation(4821,{mode:'turns',security:'reinforced'});
 assert.equal(hard.operation.security,'reinforced');
 const n=normal.state.guards.length;assert.equal(hard.state.guards.length,n+1);
 for(let i=0;i<n;i++)assert.deepEqual(hard.state.guards[i].inventory,normal.state.guards[i].inventory);
 const extra=hard.state.guards[n];assert.equal(extra.profile.id,'veteran');assert.equal(extra.profile.level,4);
 assert.deepEqual(extra.inventory.equipment,[{group:'weapons',id:'veil-4',quantity:1}]);
 assert.ok(Number.isInteger(extra.inventory.weaponConditions['veil-4'][0]));
 assert.deepEqual(createEnemyProfile(n,{role:'reinforcement'}).inventory,extra.inventory);
 const restored=makeOperation(4821,{mode:'turns',security:'reinforced'});assert.ok(restored.restore(hard.snapshot()));
 assert.deepEqual(restored.state.guards[n].inventory,extra.inventory);
});
