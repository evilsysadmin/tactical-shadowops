import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {accessoryFits,isSuppressor,ACCESSORIES,accessoryDefinition,accessoryResalePrice,effectiveAccessoryStats} from '../src/accessoryCatalog.js';

test('each fictional accessory has a price, depreciated resale and a tradeoff',()=>{
 assert.equal(ACCESSORIES.length,9);
 for(const a of ACCESSORIES){
  assert.ok(a.price>0);assert.ok(accessoryResalePrice(a.id)<a.price);
  assert.ok(a.handlingDelta<0||a.damageScale<1||a.noiseScale>1||a.rangeScale<1||a.reloadApBonus>0);
  assert.ok(a.damageScale>1||a.noiseScale<1||a.rangeScale>1||a.capacityScale>1);
 }
 for(const id of ['__proto__','constructor','missing',null,{}]){assert.equal(accessoryDefinition(id),null);assert.equal(accessoryResalePrice(id),null);}
});
test('unmodified loadouts retain baseline stats; modifiers never mutate catalog or create ammunition',()=>{
 for(const weapon of ARMORY){
  const before=JSON.stringify(weapon),base=effectiveAccessoryStats(weapon);
  for(const key of ['damage','range','capacity','initialReserve'])assert.equal(base[key],weapon[key]);
  assert.equal(base.noiseScale,1);assert.equal(base.reloadApBonus,0);
  for(const a of ACCESSORIES)if(isSuppressor(a.id)&&accessoryFits(weapon,a.id)){const suppressed=effectiveAccessoryStats(weapon,a.id);assert.equal(suppressed.damage,weapon.damage);assert.ok(suppressed.handling<weapon.handling);assert.ok(suppressed.noiseScale<1);}
  const optic=effectiveAccessoryStats(weapon,'optic');
  assert.ok(optic.range>weapon.range);assert.equal(optic.damage,weapon.damage);assert.ok(optic.handling<weapon.handling);
  const mag=effectiveAccessoryStats(weapon,'extended-mag');
  assert.ok(mag.capacity>weapon.capacity);assert.equal(mag.reloadApBonus,1);
  for(const a of ACCESSORIES){const p=effectiveAccessoryStats(weapon,a.id);assert.equal(p.capacity+p.initialReserve,weapon.capacity+weapon.initialReserve);assert.ok(p.initialReserve>=0);}
  assert.equal(JSON.stringify(weapon),before);
  assert.deepEqual(effectiveAccessoryStats(weapon,'unknown'),base);
 }
});
