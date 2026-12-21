import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleWeaponMarking,unanalysedWeaponLabel} from '../src/equipmentMarkings.js';
import {weaponDefinition} from '../src/loadout.js';
test('observed markings never fabricate manufacturer or exact technical attributes',()=>{
 assert.equal(weaponDefinition('kyonshang').name,'Raven Arms MP-25');
 assert.equal(weaponDefinition('veil-4').name,'HK MP5K');
 assert.equal(visibleWeaponMarking('kyonshang'),'Raven Arms MP-25');
 assert.equal(visibleWeaponMarking('sidearm'),'Beretta 92');
 assert.equal(visibleWeaponMarking('veil-4'),'H&K MP5K');
 assert.equal(visibleWeaponMarking('uzi'),'UZI');
 for(const id of ['unmarked','__proto__',null]){assert.equal(visibleWeaponMarking(id),null);assert.equal(unanalysedWeaponLabel(id),'Arma sin identificar');}
});
