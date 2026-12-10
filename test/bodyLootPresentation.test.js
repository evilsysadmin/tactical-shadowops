import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyLootZone,bodyLootZones} from '../src/bodyLootPresentation.js';
test('anatomical markers use explicit known locations, never invented empty slots',()=>{
 assert.equal(bodyLootZone(undefined),null);
 assert.equal(bodyLootZone('unknown'),null);
 assert.deepEqual(bodyLootZones(['vest','vest','pockets','invalid']).map(z=>z.id),['vest','pockets']);
 assert.deepEqual(bodyLootZones([]),[]);
 assert.equal(bodyLootZone('holster').name,'Funda');
});
