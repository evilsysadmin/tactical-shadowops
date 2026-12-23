import test from 'node:test';
import assert from 'node:assert/strict';
import {ammoGlance} from '../src/ammoGlance.js';
import {weaponDefinition} from '../src/loadout.js';
const unit=visibleModel=>({visibleModel});
test('rounds are grouped by caliber with their qualities and the weapons that fire them',()=>{
 const [row]=ammoGlance({'9mm-standard':60,'9mm-hollow':20},[unit('mp5'),unit('mp5'),unit('usp')]);
 assert.equal(row.caliber,'9 × 19 mm');assert.equal(row.rounds,80);
 assert.deepEqual(row.lots.map(l=>[l.quality,l.rounds]),[['standard',60],['hollow',20]]);
 assert.deepEqual(row.weapons.map(w=>[w.id,w.count]),[['mp5',2],['usp',1]]);
 assert.equal(row.weapons[0].magazines,Math.floor(80/weaponDefinition('mp5').capacity));
});
test('a weapon without rounds is flagged, and spare calibers go last',()=>{
 const rows=ammoGlance({'22lr-standard':20,'9mm-standard':1},[unit('p90'),unit('mp5')]);
 assert.deepEqual(rows.map(r=>[r.caliber,r.state]),[['9 × 19 mm','low'],['5,7 × 28 mm','empty'],['.22 LR','unused']]);
});
test('a full magazine per weapon is enough, and hidden models stay hidden',()=>{
 assert.equal(ammoGlance({'9mm-standard':weaponDefinition('mp5').capacity},[unit('mp5')])[0].state,'ok');
 assert.deepEqual(ammoGlance({},[unit(null),unit(undefined)]),[]);
});
