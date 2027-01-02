import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,STREET_WEAPON_IDS} from '../src/loadout.js';
import {weaponPrice,normalizeWeaponLicenses,weaponPurchasePlan,purchaseWeapon,weaponResalePrice,weaponSalePlan,sellWeapon} from '../src/armoryEconomy.js';
test('every weapon has an explicit fictional price; only the starter models are free',()=>{
 const enemyOnly=['veil-4','beretta-92fs-22','glock17-22','ak47','scar-l','five-seven','aps','ppsh','ruger-57','ucp','cpw','m4a1','g36c','sks','vz58','spas12','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','luger','c96','saa','glock19','p320','hk45','cz75','px4','fn509','p365',...STREET_WEAPON_IDS];
 for(const weapon of ARMORY.filter(w=>!enemyOnly.includes(w.id)))assert.ok(Number.isSafeInteger(weaponPrice(weapon.id))&&weaponPrice(weapon.id)>=0);
 for(const id of enemyOnly)assert.equal(weaponPrice(id),null);
 assert.deepEqual(ARMORY.filter(w=>weaponPrice(w.id)===0).map(w=>w.id),['kyonshang']);
 for(const id of [null,undefined,'__proto__','constructor','missing',{}])assert.equal(weaponPrice(id),null);
});
test('migration grants existing assigned models only once and ignores unknown models',()=>{
 const legacy={Vega:{primary:'mp5',secondary:'service'},Echo:{primary:'usp',secondary:'unknown'},Other:{primary:'p90'}};
 assert.deepEqual(normalizeWeaponLicenses(undefined,legacy),['service','kyonshang','usp','mp5']);
 assert.deepEqual(normalizeWeaponLicenses([],legacy),['kyonshang']);
 assert.deepEqual(normalizeWeaponLicenses(['mp5','mp5','unknown','__proto__']),['kyonshang','mp5']);
});
test('purchase is immutable, affordable, idempotent and preserves unrelated wallet fields',()=>{
 const wallet={balance:3000,issued:2,settled:1,ownedWeapons:['service','sidearm','kyonshang']};
 const first=purchaseWeapon(wallet,'mp5');assert.equal(first.accepted,true);
 assert.equal(first.record.balance,1050);assert.equal(wallet.balance,3000);assert.equal(first.record.issued,2);
 assert.deepEqual(first.record.ownedWeapons,['service','sidearm','kyonshang','mp5']);
 for(const [id,reason] of [['mp5','owned'],['p90','funds'],['missing','unknown']]){
  const rejected=purchaseWeapon(first.record,id);assert.equal(rejected.accepted,false);assert.equal(rejected.reason,reason);assert.equal(rejected.record,first.record);
 }
 assert.equal(weaponPurchasePlan({balance:-1},'mp5').reason,'invalid-balance');
 assert.equal(purchaseWeapon({balance:1950},'mp5').record.balance,0);
});

test('resale refunds 60 percent and removes a shared license without creating credits',()=>{
 const initial={balance:3000,issued:2,settled:1,ownedWeapons:['service','sidearm','kyonshang']};
 const bought=purchaseWeapon(initial,'mp5').record;
 assert.equal(weaponResalePrice('mp5'),1170);
 const sale=sellWeapon(bought,'mp5');assert.equal(sale.accepted,true);assert.equal(sale.refund,1170);
 assert.equal(sale.record.balance,2220);assert.equal(sale.record.issued,2);assert.equal(sale.record.settled,1);
 assert.deepEqual(sale.record.ownedWeapons,initial.ownedWeapons);assert.equal(bought.balance,1050);
 assert.equal(sellWeapon(sale.record,'mp5').reason,'not-owned');
 assert.equal(sellWeapon(bought,'kyonshang').reason,'starter');
 assert.equal(weaponSalePlan(bought,'missing').reason,'unknown');
 for(const name of ['Vega','Echo'])for(const slot of ['primary','secondary'])assert.equal(sellWeapon(bought,'mp5',{[name]:{[slot]:'mp5'}}).reason,'equipped');
 assert.equal(sellWeapon({...bought,balance:Number.MAX_SAFE_INTEGER},'mp5').reason,'overflow');
 for(const weapon of ARMORY)if(weaponPrice(weapon.id)>0)assert.ok(weaponResalePrice(weapon.id)<weaponPrice(weapon.id));
});
