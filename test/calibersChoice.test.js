import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,CALIBER_BALANCE,weaponDefinition} from '../src/loadout.js';
import {takesMagazines} from '../src/magazines.js';
import {caliberHits} from '../src/caliberGuide.js';
test('every caliber has at least three guns to choose from',()=>{
 for(const caliber of Object.keys(CALIBER_BALANCE))assert.ok(ARMORY.filter(w=>w.caliber===caliber).length>=3,caliber);
});
test('revolvers are fed loose and hold six; the short one reaches less',()=>{
 const long=weaponDefinition('sw-10'),short=weaponDefinition('detective');
 for(const w of [long,short]){assert.equal(w.capacity,6);assert.equal(takesMagazines(w.id),false);}
 assert.ok(short.range<long.range&&short.damage<=long.damage);
});
test('the damage panel speaks of the guns one owns, and of all of them otherwise',()=>{
 const all=caliberHits('.38 Special').none,mine=caliberHits('.38 Special','standard',['detective']).none;
 assert.ok(all[0]<all[1]);assert.deepEqual(mine,[weaponDefinition('detective').damage,weaponDefinition('detective').damage]);assert.deepEqual(caliberHits('.38 Special','standard',[]).none,all);
});
