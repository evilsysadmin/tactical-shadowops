import test from 'node:test';
import assert from 'node:assert/strict';
import {armoryIdentity} from '../src/armoryView.js';
import {ARMORY} from '../src/loadout.js';
import {weaponReference} from '../src/equipmentReferences.js';
test('armory identity presents documented manufacturer and scope without changing model labels',()=>{
 for(const weapon of ARMORY){
  const identity=armoryIdentity(weapon),ref=weaponReference(weapon.id);
  assert.equal(identity.name,weapon.name);
  if(!ref){assert.equal(identity.detail,'Referencia documental pendiente');continue;}
  assert.ok(identity.detail.includes(ref.manufacturer));assert.ok(identity.detail.includes(ref.model));
  assert.ok(identity.detail.includes(ref.scope==='familia'?'Familia de modelos':'Modelo identificado'));
 }
 assert.deepEqual(armoryIdentity({id:'unknown',name:'Prototype'}),{name:'Prototype',detail:'Referencia documental pendiente'});
});
