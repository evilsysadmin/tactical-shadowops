import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {weaponPrice,normalizeWeaponLicenses,weaponPurchasePlan,purchaseWeapon} from '../src/armoryEconomy.js';
test('every weapon has an explicit fictional price; only the starter models are free',()=>{
 for(const weapon of ARMORY)assert.ok(Number.isSafeInteger(weaponPrice(weapon.id))&&weaponPrice(weapon.id)>=0);
 assert.deepEqual(ARMORY.filter(w=>weaponPrice(w.id)===0).map(w=>w.id),['service','sidearm']);
 for(const id of [null,undefined,'__proto__','constructor','missing',{}])assert.equal(weaponPrice(id),null);
});
test('migration grants existing assigned models only once and ignores unknown models',()=>{
 const legacy={Vega:{primary:'mp5',secondary:'service'},Echo:{primary:'usp',secondary:'unknown'},Other:{primary:'p90'}};
 assert.deepEqual(normalizeWeaponLicenses(undefined,legacy),['service','sidearm','usp','mp5']);
 assert.deepEqual(normalizeWeaponLicenses([],legacy),['service','sidearm']);
 assert.deepEqual(normalizeWeaponLicenses(['mp5','mp5','unknown','__proto__']),['service','sidearm','mp5']);
});
test('purchase is immutable, affordable, idempotent and preserves unrelated wallet fields',()=>{
 const wallet={balance:1000,issued:2,settled:1,ownedWeapons:['service','sidearm']};
 const first=purchaseWeapon(wallet,'mp5');assert.equal(first.accepted,true);
 assert.equal(first.record.balance,350);assert.equal(wallet.balance,1000);assert.equal(first.record.issued,2);
 assert.deepEqual(first.record.ownedWeapons,['service','sidearm','mp5']);
 for(const [id,reason] of [['mp5','owned'],['p90','funds'],['missing','unknown']]){
  const rejected=purchaseWeapon(first.record,id);assert.equal(rejected.accepted,false);assert.equal(rejected.reason,reason);assert.equal(rejected.record,first.record);
 }
 assert.equal(weaponPurchasePlan({balance:-1},'mp5').reason,'invalid-balance');
 assert.equal(purchaseWeapon({balance:650},'mp5').record.balance,0);
});
