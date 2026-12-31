import test from 'node:test';
import assert from 'node:assert/strict';
import {accessoryFits,effectiveAccessoryStats,fittedDefinition,isSuppressor,joinParts,partAt,withPart,withoutPart} from '../src/accessoryCatalog.js';
import {weaponDefinition} from '../src/loadout.js';
import {makeSim,MAP} from '../src/sim.js';
import {captureDeployment,restoreFiniteDeployment} from '../src/deploymentLoadout.js';
import {canAllocateEquipment} from '../src/equipmentUnits.js';
import {fittedLayout} from '../src/fittedArt.js';
import {WEAPON_ANCHORS} from '../src/weaponAnchors.js';
import {RACK_DISPLAY_ART} from '../src/rackWeaponArt.js';
import {fittingChoices,placesOf} from '../src/weaponFittings.js';

test('a suppressor, a sight and a longer magazine go on together, one of each',()=>{
 let worn=withPart(null,'optic');assert.equal(worn,'optic');worn=withPart(worn,'obsidian-9');assert.equal(worn,'obsidian-9+optic');
 assert.equal(withPart(worn,'suppressor'),'suppressor+optic');worn=withPart(worn,'extended-mag');assert.equal(partAt(worn,'sight'),'optic');assert.ok(isSuppressor(worn));
 assert.equal(withoutPart(worn,'optic'),'obsidian-9+extended-mag');assert.equal(withoutPart('optic','optic'),null);assert.equal(joinParts([]),null);
 for(const bad of ['optic+obsidian-9','optic+optic','optic+nope','+',''])assert.equal(fittedDefinition(bad),null,bad);
 const gun=weaponDefinition('mp5'),stats=effectiveAccessoryStats(gun,worn);
 assert.equal(stats.noiseScale,.22);assert.equal(stats.range,gun.range*1.25);assert.equal(stats.capacity,Math.round(gun.capacity*1.4));assert.equal(stats.damage,gun.damage);assert.ok(stats.handling<gun.handling);
 assert.equal(accessoryFits(weaponDefinition('ak47'),'obsidian-9+optic'),false);
});
test('two parts survive a new night, and a part that is gone leaves the other',()=>{
 const choices={Vega:{primary:'mp5',primaryAccessory:'obsidian-9+optic'},Echo:{primary:'kyonshang'}},units=n=>({weapons:{mp5:1,kyonshang:2},accessories:{optic:1,...(n?{'obsidian-9':1}:{})}});
 const both=makeSim(MAP,{mode:'turns'});restoreFiniteDeployment(both,choices,{equipmentUnits:units(1)});assert.equal(captureDeployment(both).Vega.primaryAccessory,'obsidian-9+optic');
 const one=makeSim(MAP,{mode:'turns'});restoreFiniteDeployment(one,choices,{equipmentUnits:units(0)});assert.equal(captureDeployment(one).Vega.primaryAccessory,'optic');
 assert.equal(canAllocateEquipment(units(1),choices,'accessories','optic','Echo','primaryAccessory'),false);
});
test('parts are drawn on the gun, inside one frame, for every gun with a picture',()=>{
 for(const id of Object.keys(RACK_DISPLAY_ART))assert.ok(WEAPON_ANCHORS[id],id);
 const bare=fittedLayout('mp5',null),full=fittedLayout('mp5','obsidian-9+optic');assert.equal(bare,null);assert.deepEqual(full.parts.map(p=>p.id),['obsidian-9','optic']);
 const [x,y,w,h]=full.box;for(const p of full.parts)assert.ok(p.x+p.width*.95<=x+w+1&&p.y>=y-1&&p.y+p.height*.9<=y+h);
});
test('the drawer lists what is owned and says why a part cannot go on',()=>{
 assert.deepEqual(placesOf('sw-10',null),['muzzle','sight']);assert.deepEqual(placesOf('mp5',null),['muzzle','sight','magazine']);
 const list=fittingChoices('muzzle',{'pbs-1':1,'obsidian-9':1,optic:1},id=>id==='pbs-1'?{ok:false,reason:'unfit'}:{ok:true});
 assert.deepEqual(list.map(c=>[c.id,c.ok,c.why]),[['obsidian-9',true,''],['pbs-1',false,'No encaja en esta arma']]);
});
