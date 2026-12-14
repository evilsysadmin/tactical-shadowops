import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeWeaponInstances,reconcileWeaponInstances,validateWeaponInstances,wearWeaponInstance,weaponConditionLabel,MAX_WEAPON_INSTANCES} from '../src/weaponInstances.js';
test('legacy stock migrates deterministically to distinct full-condition units',()=>{
 const counts={starter:2,compact:1},a=initializeWeaponInstances(counts),b=initializeWeaponInstances({compact:1,starter:2});
 assert.equal(a.ok,true);assert.deepEqual(a,b);assert.equal(a.ledger.items.length,3);
 assert.equal(new Set(a.ledger.items.map(i=>i.serial)).size,3);
 assert.ok(a.ledger.items.every(i=>i.condition===100));assert.ok(validateWeaponInstances(counts,a.ledger));
});
test('wear belongs to one instance, survives validation, and cannot be reset by remigration',()=>{
 const counts={starter:2},a=initializeWeaponInstances(counts).ledger;
 const worn=wearWeaponInstance(counts,a,1,100,81);
 assert.equal(worn.ok,true);assert.equal(worn.ledger.items[0].condition,19);
 assert.equal(worn.ledger.items[1].condition,100);assert.equal(a.items[0].condition,100);
 assert.deepEqual(initializeWeaponInstances(counts,worn.ledger).ledger,worn.ledger);
 assert.equal(wearWeaponInstance(counts,worn.ledger,1,100,1).reason,'stale');
 assert.equal(wearWeaponInstance(counts,worn.ledger,1,19,100).ledger.items[0].condition,0);
 assert.equal(weaponConditionLabel(19),'Crítico');assert.equal(weaponConditionLabel(0),'Inutilizable');
});
test('malformed or inconsistent ledgers fail closed without minting replacement units',()=>{
 const counts={starter:2},ledger=initializeWeaponInstances(counts).ledger;
 assert.equal(initializeWeaponInstances({starter:MAX_WEAPON_INSTANCES+1}).reason,'invalid-stock');
 assert.equal(initializeWeaponInstances(counts,null).reason,'invalid-ledger');
 assert.equal(initializeWeaponInstances({starter:3},ledger).reason,'invalid-ledger');
 assert.equal(initializeWeaponInstances(counts,{...ledger,items:[ledger.items[0],ledger.items[0]]}).reason,'invalid-ledger');
 assert.equal(wearWeaponInstance(counts,ledger,1,100,-1).reason,'invalid-wear');
});

test('stock transactions keep existing serials and never recycle removed ones',()=>{
 const counts={starter:2},a=initializeWeaponInstances(counts).ledger;
 const worn=wearWeaponInstance(counts,a,1,100,30).ledger;
 const added=reconcileWeaponInstances(counts,{starter:2,compact:2},worn);
 assert.equal(added.ok,true);assert.equal(added.ledger.items[0].condition,70);
 const reduced=reconcileWeaponInstances({starter:2,compact:2},{starter:2,compact:1},added.ledger);
 assert.equal(reduced.ok,true);
 assert.deepEqual(reduced.ledger.items.map(i=>i.serial),[1,2,3]);
 const repurchased=reconcileWeaponInstances({starter:2,compact:1},{starter:2,compact:2},reduced.ledger);
 assert.deepEqual(repurchased.ledger.items.map(i=>i.serial),[1,2,3,5]);
 assert.equal(repurchased.ledger.items[0].condition,70);
 assert.equal(reconcileWeaponInstances(counts,counts,null).ok,false);
 assert.equal(reconcileWeaponInstances(counts,{starter:MAX_WEAPON_INSTANCES+1},a).ok,false);
});
