import test from 'node:test';
import assert from 'node:assert/strict';
import {WEAPON_REFERENCES,EQUIPMENT_ART_REFERENCES,weaponReference,equipmentArtReference} from '../src/equipmentReferences.js';
import {weaponDefinition} from '../src/loadout.js';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
test('reference catalog is immutable, sourced, and independent of gameplay numbers',()=>{
 for(const id of ['service','sidearm','glock17','p226','usp','mp5','uzi','p90','mp7']){
  const ref=weaponReference(id);assert.ok(ref);assert.ok(weaponDefinition(id));assert.ok(Object.isFrozen(ref));
  assert.ok(ref.manufacturer&&ref.model&&ref.kind);assert.match(ref.source,/^https:\/\//);assert.ok(['modelo','familia'].includes(ref.scope));
  for(const field of ['damage','range','capacity','price','noiseScale','ap'])assert.equal(Object.hasOwn(ref,field),false);
 }
 assert.ok(Object.isFrozen(WEAPON_REFERENCES));assert.ok(Object.isFrozen(EQUIPMENT_ART_REFERENCES));
 for(const item of ACCESSORIES)assert.ok(equipmentArtReference(item.id));
 for(const id of [null,undefined,'__proto__','constructor','missing',{}]){assert.equal(weaponReference(id),null);assert.equal(equipmentArtReference(id),null);}
});
