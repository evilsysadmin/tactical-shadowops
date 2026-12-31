import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout,configureWeapon,weaponDefinition} from '../src/loadout.js';
import {accessorySlotStats,accessoryAssignmentPlan,configureAccessory} from '../src/accessoryLoadout.js';
test('accessory assignment uses owned licenses, preserves other slots and does not create ammunition',()=>{
 const l=makeLoadout();configureWeapon(l,'primary','mp5');
 const original=l.slots.primary,other=l.slots.secondary,total=original.magazine+original.reserve;
 assert.equal(accessoryAssignmentPlan(l,'primary','extended-mag',[]).reason,'not-owned');
 assert.equal(accessoryAssignmentPlan(l,'primary','extended-mag',['extended-mag'],{allowed:false}).reason,'sealed');
 assert.equal(l.slots.primary,original);
 const plan=configureAccessory(l,'primary','extended-mag',['extended-mag']);assert.ok(plan.ok);
 assert.ok(l.slots.primary.magazine>original.magazine);
 assert.equal(l.slots.primary.magazine+l.slots.primary.reserve,total);
 assert.equal(l.slots.secondary,other);assert.equal(accessorySlotStats(l.slots.primary).reloadApBonus,1);
 assert.ok(configureAccessory(l,'primary',null,[]).ok);
 assert.equal(l.slots.primary.magazine,weaponDefinition('mp5').capacity);
 assert.equal(l.slots.primary.magazine+l.slots.primary.reserve,total);
 assert.equal(accessorySlotStats(l.slots.primary).reloadApBonus,0);
});
test('unknown, empty, unchanged and malformed assignments leave game state intact',()=>{
 const l=makeLoadout(),original=l.slots.primary;
 assert.equal(accessoryAssignmentPlan(l,'secondary','suppressor',['suppressor']).reason,'empty-slot');
 assert.equal(accessoryAssignmentPlan(l,'__proto__',null,[]).reason,'empty-slot');
 assert.equal(accessoryAssignmentPlan(l,'primary','constructor',[]).reason,'unknown');
 assert.equal(accessoryAssignmentPlan(l,'primary',null,[]).reason,'unchanged');
 assert.equal(l.slots.primary,original);assert.equal(accessorySlotStats(l.slots.secondary),null);
 original.reserve=-1;assert.equal(configureAccessory(l,'primary','optic',['optic']).reason,'invalid-ammo');
 assert.equal(l.slots.primary,original);
});
test('replacing one accessory removes previous modifiers and isolates each operative',()=>{
 const a=makeLoadout(),b=makeLoadout(),weapon=weaponDefinition(a.weapon);
 assert.ok(configureAccessory(a,'primary','suppressor',['suppressor','optic']).ok);
 assert.equal(accessorySlotStats(a.slots.primary).damage,weapon.damage);assert.ok(accessorySlotStats(a.slots.primary).handling<weapon.handling);
 assert.ok(configureAccessory(a,'primary','optic',['optic']).ok);
 assert.equal(accessorySlotStats(a.slots.primary).noiseScale,1);
 assert.ok(accessorySlotStats(a.slots.primary).range>weapon.range);
 assert.equal(accessorySlotStats(b.slots.primary).range,weapon.range);
});
