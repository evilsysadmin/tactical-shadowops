import test from 'node:test';
import assert from 'node:assert/strict';
import {benchFit,WEAPON_EDGES} from '../src/benchFit.js';
import {weaponDefinition} from '../src/loadout.js';
import {RACK_DISPLAY_ART} from '../src/rackWeaponArt.js';
test('weapons of one kind take a similar length on the bench and all rest on the mat',()=>{
 const kinds={};
 for(const id of Object.keys(WEAPON_EDGES)){
  const fit=benchFit(id);assert.ok(fit,id);(kinds[weaponDefinition(id).category]??=[]).push(fit.width);
  assert.ok(fit.width<=1&&fit.height<=.85,id+' stays inside its place');
 }
 for(const [kind,widths] of Object.entries(kinds))assert.ok(Math.max(...widths)/Math.min(...widths)<1.25,kind+' '+widths.map(w=>w.toFixed(2)));
 assert.ok(Math.max(...kinds.pistols)<Math.min(...kinds.shotguns));
});
test('every drawing mounted in the room is measured; unknown weapons are left alone',()=>{
 for(const id of Object.keys(RACK_DISPLAY_ART))assert.ok(WEAPON_EDGES[id],id);
 assert.equal(benchFit(null),null);assert.equal(benchFit('toString'),null);
});
