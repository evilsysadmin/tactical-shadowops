import test from 'node:test';
import assert from 'node:assert/strict';
import {ageStarterWeapons,STARTER_CONDITION} from '../src/weaponInstances.js';
import {STARTER_WEAPON} from '../src/loadout.js';
const id=STARTER_WEAPON.id;
test('first pistols from an old save are worn like those of a new one, once',()=>{
 const old={version:1,nextSerial:6,items:[{serial:1,model:id,condition:100},{serial:2,model:id,condition:97},{serial:3,model:id,condition:95},{serial:4,model:'mp5',condition:100},{serial:5,model:id,condition:100,salvageRun:3}]};
 const aged=ageStarterWeapons(old);
 assert.deepEqual(aged.items.map(i=>i.condition),[...STARTER_CONDITION,95,100,100]);
 assert.equal(ageStarterWeapons(aged),aged,'nothing left to change');
});
