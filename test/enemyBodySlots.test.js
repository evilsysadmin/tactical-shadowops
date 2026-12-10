import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemyProfile} from '../src/enemyProfiles.js';
import {bodyLootObjects,bodyLootChoices,bodyLootConsumableSlots,bodyLootPartition} from '../src/bodyLootSelection.js';
import {makeSim,MAP} from '../src/sim.js';

test('generated enemy loadouts have explicit body locations; legacy inventory does not invent them',()=>{
 const patrol=createEnemyProfile(0),veteran=createEnemyProfile(3);
 assert.equal(bodyLootChoices(bodyLootObjects(0,patrol))[0].slot,'holster');
 assert.equal(bodyLootChoices(bodyLootObjects(3,veteran))[0].slot,'hands');
 assert.deepEqual(bodyLootConsumableSlots(patrol,{rounds:12,keycards:1,medkit:false}),{rounds:'vest',keycards:'pockets'});
 assert.equal(bodyLootChoices(bodyLootObjects(0,{inventory:patrol.inventory}))[0].slot,undefined);
 assert.deepEqual(bodyLootConsumableSlots({inventory:patrol.inventory},{rounds:12}),{});
});
test('partial transfer retains the original location and identity of remaining items',()=>{
 const g=createEnemyProfile(2),objects=bodyLootObjects(2,g);
 assert.equal(objects.length,2);
 const p=bodyLootPartition(objects,[objects[0].uid],30,'Echo');
 assert.ok(p.ok);
 assert.equal(p.remaining[0].slot,'vest');
 assert.deepEqual(bodyLootChoices(bodyLootObjects(2,{...g,searched:true,remainingLoot:p.remaining})),bodyLootChoices([objects[1]]));
});
test('locations survive a partial body search and simulation snapshot restore',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[2];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down'});
 const p=s.previewSearch(0,{guard:2}),first=p.choices.find(o=>o.group==='weapons'),second=p.choices.find(o=>o.group==='accessories');
 assert.equal(first.slot,'holster');assert.equal(second.slot,'vest');
 assert.ok(s.searchBody(0,{guard:2,ids:[first.uid],consumables:{rounds:0,keycards:0,medkit:false}}));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(s.snapshot()));
 assert.deepEqual(fresh.previewSearch(0,{guard:2}).choices,[second]);
 assert.deepEqual(bodyLootConsumableSlots(fresh.state.guards[2],{rounds:12,keycards:1}),{rounds:'vest',keycards:'pockets'});
});
