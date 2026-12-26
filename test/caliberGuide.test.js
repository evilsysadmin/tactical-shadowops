import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {AMMO_CALIBERS} from '../src/ammunitionCatalog.js';
import {CALIBER_NOTES,caliberFacts,caliberImage} from '../src/caliberGuide.js';
test('every caliber in the game has its card, its drawing and figures taken from the game',()=>{
 assert.deepEqual(Object.keys(CALIBER_NOTES).sort(),Object.keys(AMMO_CALIBERS).sort());
 for(const caliber of Object.keys(AMMO_CALIBERS)){
  const f=caliberFacts(caliber);assert.ok(existsSync(new URL('../public'+caliberImage(caliber),import.meta.url)),caliber);
  assert.ok(f.weapons.length&&f.damage[0]>0&&f.damage[1]>=f.damage[0],caliber);assert.ok(f.through.plates<=f.through.vest);
 }
 assert.equal(caliberFacts('toString'),null);assert.ok(caliberFacts('5,7 × 28 mm').through.plates>caliberFacts('.25 ACP').through.plates);
});
