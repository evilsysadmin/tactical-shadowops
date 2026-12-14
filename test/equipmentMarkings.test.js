import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleWeaponMarking,unanalysedWeaponLabel} from '../src/equipmentMarkings.js';
test('observed markings never fabricate manufacturer or exact technical attributes',()=>{
 assert.equal(visibleWeaponMarking('sidearm'),'Beretta 92');
 assert.equal(visibleWeaponMarking('veil-4'),'VEIL-4');
 assert.equal(visibleWeaponMarking('uzi'),'UZI');
 for(const id of ['unmarked','__proto__',null]){assert.equal(visibleWeaponMarking(id),null);assert.equal(unanalysedWeaponLabel(id),'Arma sin identificar');}
});
