import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,activeWeapon} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
test('pistol catalog has named distinct game profiles and valid modes',()=>{assert.equal(ARMORY.length,5);assert.equal(new Set(ARMORY.map(w=>w.id)).size,5);assert.ok(ARMORY.every(w=>w.category==='pistols'&&w.damage>0&&w.capacity>0&&w.modes.includes('single')));});
test('deployment armory assigns real independent slots and locks when operation starts',()=>{const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],b=s.state.agents[1];assert.ok(s.canConfigureArmory());assert.ok(s.armoryEquip(0,'primary','p226'));assert.equal(activeWeapon(a.loadout).name,'SIG Sauer P226');assert.equal(a.loadout.magazine,8);assert.equal(b.loadout.weapon,'service');assert.ok(s.armoryEquip(0,'secondary','usp'));assert.equal(a.loadout.slots.secondary.weapon,'usp');assert.equal(s.armoryEquip(0,'primary','unknown'),false);assert.ok(s.endTurn());assert.equal(s.canConfigureArmory(),false);assert.equal(s.armoryEquip(0,'primary','service'),false);});
test('realtime movement queue closes armory before simulated time advances',()=>{const s=makeSim(MAP,{mode:'realtime'});assert.ok(s.canConfigureArmory());assert.ok(s.order(4,1.5));assert.equal(s.canConfigureArmory(),false);assert.equal(s.armoryEquip(0,'primary','usp'),false);});
