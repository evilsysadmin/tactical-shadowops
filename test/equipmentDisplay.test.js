import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout,activeWeapon} from '../src/loadout.js';
import {configureAccessory,accessorySlotStats,equipmentSlotLabel} from '../src/accessoryLoadout.js';
test('slot display uses effective game capacity and assigned accessory label',()=>{
 const l=makeLoadout(),base=activeWeapon(l);
 assert.equal(equipmentSlotLabel(l.slots.primary),base.name);
 assert.equal(equipmentSlotLabel(l.slots.secondary,'Sin secundaria'),'Sin secundaria');
 assert.equal(accessorySlotStats(l.slots.secondary),null);
 assert.ok(configureAccessory(l,'primary','extended-mag',['extended-mag']).ok);
 const profile=accessorySlotStats(l.slots.primary);
 assert.equal(profile.capacity,activeWeapon(l).capacity);
 assert.equal(profile.capacity,l.magazine);
 assert.equal(equipmentSlotLabel(l.slots.primary),base.name+' · Cargador ampliado');
 assert.ok(configureAccessory(l,'primary',null,[]).ok);
 assert.equal(equipmentSlotLabel(l.slots.primary),base.name);
 assert.equal(accessorySlotStats(l.slots.primary).capacity,base.capacity);
});
test('unknown accessory IDs cannot leak into labels or alter base display',()=>{
 const l=makeLoadout(),slot={...l.slots.primary,accessory:'constructor'};
 assert.equal(equipmentSlotLabel(slot),activeWeapon(l).name);
 assert.equal(accessorySlotStats(slot).capacity,activeWeapon(l).capacity);
 assert.equal(equipmentSlotLabel({weapon:'missing'}),'Sin arma asignada');
});
