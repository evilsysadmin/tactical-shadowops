import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponDefinition} from '../src/loadout.js';
import {characterOf} from '../src/pistolCharacter.js';
import {nexoItemTier} from '../src/nexoReputation.js';
import {initialNexoStock} from '../src/vendorStock.js';
import {weaponReferenceValue} from '../src/armoryEconomy.js';
import {concealmentOf} from '../src/concealment.js';
import {hasOwnRecoil} from '../src/recoil.js';
import {WEAPON_ANCHORS} from '../src/weaponAnchors.js';
import {HELD_MUZZLES} from '../src/heldMuzzles.js';
const NEW=['p99','usp-compact','px4','fn509','cz-p10','p365'];
test('the modern pistols are complete, each its own, and nobody sells one to a new crew',()=>{
 for(const id of NEW){
  const w=weaponDefinition(id);assert.equal(w.caliber,'9 × 19 mm',id);assert.ok(characterOf(id).id,id);assert.ok(hasOwnRecoil(id),id);assert.ok(WEAPON_ANCHORS[id]&&HELD_MUZZLES[id],id);
  assert.ok(weaponReferenceValue(id)>=900,id+' is a saving goal');assert.ok(nexoItemTier('weapons',id)>=2,id+' asks for trust');assert.ok(!initialNexoStock().weapons[id],id);
 }
 assert.equal(new Set(NEW.map(id=>{const w=weaponDefinition(id);return [w.damage,w.range,w.capacity,characterOf(id).id].join();})).size,NEW.length);
 assert.ok(concealmentOf('p365')>concealmentOf('usp-compact')&&concealmentOf('usp-compact')>concealmentOf('usp'));
});
