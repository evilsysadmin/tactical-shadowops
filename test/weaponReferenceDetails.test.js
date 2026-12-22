import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {weaponReferenceDetails} from '../src/weaponReferenceDetails.js';

test('real model reference data never invents an individual manufacturing date',()=>{
 for(const model of ARMORY){
  const facts=weaponReferenceDetails(model.id);
  assert.equal(facts.caliber,model.caliber);
  assert.equal(facts.manufactured,'Desconocida');
 }
 assert.equal(weaponReferenceDetails('rata-9').introduced,'1961');
 assert.equal(weaponReferenceDetails('torque-38').variant,'68/2');
 assert.equal(weaponReferenceDetails('mp5').length,'Desconocida');
 assert.equal(weaponReferenceDetails('missing'),null);
});
