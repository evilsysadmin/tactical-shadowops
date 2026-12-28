import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,STREET_WEAPON_IDS,weaponDefinition} from '../src/loadout.js';
import {isIron,weaponSchool,bondTrait,unitTraits} from '../src/weaponSchool.js';
import {conditionEffects} from '../src/weaponConditionEffects.js';
import {gameWear} from '../src/equipmentWear.js';
import {WEAPON_TRAITS,applyWeaponTraits,validWeaponTraits} from '../src/weaponTraits.js';
import {upgradeQuote} from '../src/weaponUpgrades.js';
import {weaponPartsSheet} from '../src/weaponPartsSheet.js';
const wallet=unit=>({balance:900,issued:0,settled:0,equipmentUnits:{weapons:{[unit.model]:1}},weaponInstances:{version:1,nextSerial:2,items:[{serial:1,condition:60,...unit}]}});
test('all street guns are iron, and both schools are well stocked',()=>{
 for(const id of STREET_WEAPON_IDS)assert.ok(isIron(id),id);
 const iron=ARMORY.filter(w=>isIron(w.id)).length;assert.ok(iron>=30&&ARMORY.length-iron>=20);
 assert.equal(weaponSchool('glock17').id,'modern');assert.equal(weaponSchool('webley').id,'iron');
});
test('iron shrugs off neglect and wears half as fast',()=>{
 assert.equal(conditionEffects(65,'webley').hit,0);assert.ok(conditionEffects(65,'glock17').hit>0);
 for(const c of [10,30,50]){const old=conditionEffects(c,'webley'),now=conditionEffects(c,'glock17');assert.ok(old.hit<now.hit&&old.damage>now.damage&&old.jam<now.jam,String(c));}
 assert.ok(gameWear(60,'glock17')===2*gameWear(60,'webley'));assert.equal(gameWear(1,'webley'),1);
});
test('the workshop jobs are only for iron, two at most, and cost something in the hand',()=>{
 for(const id of ['chamber-job','barrel-long','grip-fit']){assert.ok(upgradeQuote(wallet({model:'webley'}),1,id).ok,id);assert.equal(upgradeQuote(wallet({model:'glock17'}),1,id).reason,'not-iron');}
 const traits=['tuned-trigger','fitted-action','hot-chamber','fitted-grip'];assert.ok(validWeaponTraits(traits));
 assert.equal(upgradeQuote(wallet({model:'webley',traits}),1,'barrel-long').reason,'full');
 const base=weaponDefinition('webley'),hot=applyWeaponTraits(base,['hot-chamber']);
 assert.equal(hot.damage,base.damage+8);assert.ok(hot.handling<base.handling&&hot.recoil>base.recoil);
});
test('a worked old gun stands up to a modern one, and still has its own drawbacks',()=>{
 const iron=applyWeaponTraits(weaponDefinition('webley'),['tuned-trigger','fitted-barrel','hot-chamber','fitted-grip','bond-3']),modern=weaponDefinition('glock17');
 assert.ok(iron.damage>=modern.damage*.95&&iron.damage<=modern.damage*1.15,String(iron.damage));assert.ok(iron.handling>=modern.handling);
 assert.ok(iron.capacity<modern.capacity&&iron.recoil>modern.recoil);
});
test('the bond belongs to one exact old gun and is never stored',()=>{
 const unit=uses=>({serial:1,model:'webley',serviceRecord:{uses},traits:['tuned-trigger']});
 assert.equal(bondTrait(unit(39)),null);assert.equal(bondTrait(unit(40)),'bond-1');assert.equal(bondTrait(unit(130)),'bond-2');assert.equal(bondTrait(unit(900)),'bond-3');
 assert.equal(bondTrait({...unit(900),model:'glock17'}),null);
 const u=unit(900);assert.deepEqual(unitTraits(u),['tuned-trigger','bond-3']);assert.deepEqual(u.traits,['tuned-trigger']);
 const sheet=weaponPartsSheet({...u,condition:60});assert.equal(sheet.rows.find(r=>r.part==='bond').state,'Vieja compañera');assert.equal(sheet.summary,weaponPartsSheet({...u,condition:60,serviceRecord:undefined}).summary,'the bond is not a part');
});
test('small quirks stay small',()=>{for(const t of Object.values(WEAPON_TRAITS))if(!t.kind)assert.ok(!t.handling&&!t.recoil);});
