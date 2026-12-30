import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCESSORIES,ACCESSORY_NOTES,accessoryFor,accessoryFits,effectiveAccessoryStats,isSuppressor} from '../src/accessoryCatalog.js';
import {accessoryAssignmentPlan} from '../src/accessoryLoadout.js';
import {ARMORY,weaponDefinition} from '../src/loadout.js';
import {BROKERS} from '../src/brokers.js';
const cans=ACCESSORIES.filter(a=>a.kind==='suppressor'),fits=id=>ARMORY.filter(w=>accessoryFits(w,id)).map(w=>w.id);
test('every can fits something, has a word of its own, and somebody sells it',()=>{
 assert.equal(cans.length,7);for(const c of cans){assert.ok(fits(c.id).length,c.id);assert.ok(ACCESSORY_NOTES[c.id],c.id);assert.ok(BROKERS.some(b=>b.accessories?.includes(c.id)),c.id);assert.ok(isSuppressor(c.id));}
 assert.equal(isSuppressor('optic'),false);assert.deepEqual(fits('pbs-1'),['ak47']);assert.deepEqual(fits('skorpion-can'),['rata-9']);
});
test('wheelguns, shotguns and pocket .25s stay loud',()=>{
 for(const w of ARMORY)if(w.category==='shotguns'||['.38 Special','.357 Magnum','.44 Magnum','.25 ACP'].includes(w.caliber))assert.ok(!cans.some(c=>accessoryFits(w,c.id)),w.id);
});
test('a .45 can takes a 9 mm, and lets more of it out',()=>{
 const at=(gun,id)=>effectiveAccessoryStats(weaponDefinition(gun),id).noiseScale;assert.equal(at('m1911','suppressor'),.25);assert.ok(at('glock17','suppressor')>at('m1911','suppressor'));assert.ok(at('glock17','obsidian-9')<at('glock17','suppressor'));
});
test('what does not fit cannot be screwed on, and one from an old save does nothing',()=>{
 const slot={weapon:'ak47',magazine:10,reserve:20,accessory:'suppressor'},loadout={slots:{primary:{...slot,accessory:null}}};
 assert.equal(accessoryAssignmentPlan(loadout,'primary','suppressor',['suppressor']).reason,'unfit');assert.ok(accessoryAssignmentPlan(loadout,'primary','pbs-1',['pbs-1']).ok);
 const stats=effectiveAccessoryStats(weaponDefinition('ak47'),slot.accessory);assert.equal(stats.accessory,null);assert.equal(stats.noiseScale,1);assert.equal(stats.damage,weaponDefinition('ak47').damage);
});
test('the shelf says what each one is for',()=>{
 assert.equal(accessoryFor('pbs-1'),'Solo AK-47');assert.equal(accessoryFor('obsidian-9'),'9 × 19 mm · .380 ACP');assert.equal(accessoryFor('optic'),'Accesorio');for(const c of cans)assert.doesNotMatch(accessoryFor(c.id),/undefined|-9$/);
});
