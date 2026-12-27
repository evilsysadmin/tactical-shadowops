import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponDefinition} from '../src/loadout.js';
import {weaponDisplaySummary,attackDisplayOutcome,attackBlockLabel,attackMarkerLabel} from '../src/weaponDisplay.js';
test('unidentified equipment summary hides stats without modifying the model',()=>{
 const weapon=weaponDefinition('veil-4'),slot={weapon:weapon.id,lootWeapon:{guard:4,id:weapon.id}},before=JSON.stringify(weapon);
 assert.deepEqual(weaponDisplaySummary(slot,weapon,1),{name:'H&K MP5K · Sin analizar',damage:'???',range:'???',capacity:'???'});
 assert.deepEqual(weaponDisplaySummary({weapon:weapon.id},weapon,1),{name:weapon.name,damage:String(weapon.damage),range:(weapon.range+1)+' cas.',capacity:weapon.capacity});
 assert.equal(JSON.stringify(weapon),before);
});
test('attack prediction does not expose hidden damage or expected neutralization',()=>{
 const plan={ok:true,damage:30,neutralizes:true};
 assert.equal(attackDisplayOutcome(plan,true),'Daño desconocido');
 assert.equal(attackDisplayOutcome(plan,false),'Hasta 30 daño si acierta');
 assert.equal(attackDisplayOutcome({...plan,ok:false},false),'Hasta 30 daño si acierta');
});

test('readable markings do not change the technical analysis entitlement',()=>{
 const weapon=weaponDefinition('sidearm'),slot={weapon:weapon.id,identified:false};
 assert.deepEqual(weaponDisplaySummary(slot,weapon),{name:'Beretta 92 · Sin analizar',damage:'???',range:'???',capacity:'???'});
 assert.equal(weaponDisplaySummary({...slot,identified:true},weapon).name,weapon.name);
});

test('cursor displays actual attack rejection and hides unknown damage',()=>{
 for(const [reason,label] of [['ammo','Cargador vacío · Recarga'],['budget','AP insuficientes'],['blocked','Visión bloqueada'],['range','Fuera de alcance'],['reserved','Bala reservada · Overwatch']]){
  assert.equal(attackBlockLabel(reason),label);assert.equal(attackMarkerLabel({ok:false,reason}),label);
 }
 assert.equal(attackMarkerLabel({ok:true,ap:2,damage:30,cover:'none'},true),'2 AP · ???');
});
