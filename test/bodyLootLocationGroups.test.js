import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyLootGroup} from '../src/bodyLootPresentation.js';
test('downed weapons are grouped on the ground, supplies retain explicit body location',()=>{
 assert.equal(bodyLootGroup('hands','weapons').id,'ground');
 assert.equal(bodyLootGroup('holster','weapons').id,'ground');
 assert.equal(bodyLootGroup(undefined,'weapons').id,'ground');
 assert.equal(bodyLootGroup('vest','accessories').id,'vest');
 assert.equal(bodyLootGroup('vest').id,'vest');
 assert.equal(bodyLootGroup('pockets').name,'Bolsillos');
 assert.equal(bodyLootGroup(undefined).id,'unknown');
 assert.equal(bodyLootGroup('invalid','accessories').id,'unknown');
});
