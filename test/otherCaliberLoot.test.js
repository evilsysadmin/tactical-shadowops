import test from 'node:test';
import assert from 'node:assert/strict';
import {storeLootedRounds,setAsideRounds} from '../src/roundPool.js';
import {weaponDefinition} from '../src/loadout.js';
const slot=(weapon,more={})=>({weapon,magazine:0,reserve:0,...more});
const carrying=(primary,secondary)=>({activeSlot:'primary',slots:{primary,secondary}});
const cal=weaponDefinition('sidearm').caliber;
test('rounds go to the weapon that fires them, even a holstered one',()=>{
 const other='detective',c=weaponDefinition(other)?.caliber;assert.ok(c&&c!==cal);
 const l=carrying(slot('sidearm'),slot(other));
 storeLootedRounds(l,c,'surplus',6);assert.equal(l.slots.secondary.reserve,6);assert.equal(l.slots.primary.reserve,0);assert.deepEqual(setAsideRounds(l),[]);
 storeLootedRounds(l,cal,'standard',4);assert.equal(l.slots.primary.reserve,4);
});
test('rounds nothing fires yet are set aside with their quality',()=>{
 const l=carrying(slot('sidearm'),slot(null));
 storeLootedRounds(l,'.38 Special','standard',6);storeLootedRounds(l,'.38 Special','surplus',2);
 assert.deepEqual(setAsideRounds(l),[{caliber:'.38 Special',rounds:8}]);
 assert.deepEqual(l.slots.primary.caliberReserveQualities,{'.38 Special':{standard:6,surplus:2}});assert.equal(l.slots.primary.reserve,0);
 storeLootedRounds(l,'.38 Special','standard',0);assert.equal(setAsideRounds(l)[0].rounds,8);
});
test('with a picked-up gun in hand they wait in the same pool the swap reads',()=>{
 const l=carrying(slot('sidearm',{lootWeapon:{guard:0,id:'sidearm',original:{},ammoByCaliber:{},roundQualities:{}}}),slot(null));
 storeLootedRounds(l,'.38 Special','surplus',3);assert.equal(l.slots.primary.lootWeapon.ammoByCaliber['.38 Special'],3);
});
