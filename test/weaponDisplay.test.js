import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponDefinition} from '../src/loadout.js';
import {weaponDisplaySummary,attackDisplayOutcome} from '../src/weaponDisplay.js';
test('unidentified equipment summary hides stats without modifying the model',()=>{
 const weapon=weaponDefinition('veil-4'),slot={weapon:weapon.id,lootWeapon:{guard:4,id:weapon.id}},before=JSON.stringify(weapon);
 assert.deepEqual(weaponDisplaySummary(slot,weapon,1),{name:'VEIL-4 · Sin analizar',damage:'???',range:'???',capacity:'???'});
 assert.deepEqual(weaponDisplaySummary({weapon:weapon.id},weapon,1),{name:weapon.name,damage:String(weapon.damage),range:(weapon.range+1)+' u',capacity:weapon.capacity});
 assert.equal(JSON.stringify(weapon),before);
});
test('attack prediction does not expose hidden damage or expected neutralization',()=>{
 const plan={ok:true,damage:30,neutralizes:true};
 assert.equal(attackDisplayOutcome(plan,true),'Daño desconocido');
 assert.equal(attackDisplayOutcome(plan,false),'30 daño · Neutralización');
 assert.equal(attackDisplayOutcome({...plan,ok:false},false),'30 daño');
});

test('readable markings do not change the technical analysis entitlement',()=>{
 const weapon=weaponDefinition('sidearm'),slot={weapon:weapon.id,identified:false};
 assert.deepEqual(weaponDisplaySummary(slot,weapon),{name:'Beretta 92 · Sin analizar',damage:'???',range:'???',capacity:'???'});
 assert.equal(weaponDisplaySummary({...slot,identified:true},weapon).name,weapon.name);
});
