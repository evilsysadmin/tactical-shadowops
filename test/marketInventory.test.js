import test from 'node:test';
import assert from 'node:assert/strict';
import {marketInventory,marketCreditShortfall,marketWeaponStock} from '../src/marketInventory.js';
import {ARMORY,STREET_WEAPON_IDS} from '../src/loadout.js';
import {nexoUsedUnit} from '../src/vendorStock.js';
import {weaponPrice,NEXO_WEAPON_CATALOG,WEAPON_PRICES} from '../src/armoryEconomy.js';
import {normalizeVendorStock} from '../src/vendorStock.js';
const ids=items=>items.map(w=>w.id);
test('market filters preserve category and distinguish owned from affordable items',()=>{
 const wallet={balance:3000,ownedWeapons:['kyonshang']};
 assert.deepEqual(ids(marketInventory(wallet,'pistols','owned')),['kyonshang']);
 assert.deepEqual(marketInventory(wallet,'smgs','owned'),[]);
 assert.equal(marketInventory(wallet,'smgs','affordable').length,4);
 assert.equal(marketInventory(wallet,'pistols','affordable').length,17);
 assert.deepEqual(marketInventory(wallet,'pistols'),NEXO_WEAPON_CATALOG.filter(w=>w.category==='pistols'&&w.id!=='kyonshang'),'only what is for sale');
 assert.deepEqual(ids(marketInventory({...wallet,ownedWeapons:['kyonshang','torque-38']},'pistols')),ids(marketInventory(wallet,'pistols')),'owned iron he does not sell is not on the shelf');
 assert.ok(ids(marketInventory({...wallet,ownedWeapons:['kyonshang','torque-38']},'pistols','owned')).includes('torque-38'),'but it can be sold to him');
 assert.deepEqual(marketInventory(wallet,'invalid'),[]);
});
test('affordability follows live wallet without modifying its state',()=>{
 const wallet={balance:600,ownedWeapons:['kyonshang','glock17']},before=JSON.stringify(wallet);
 assert.deepEqual(ids(marketInventory(wallet,'pistols','affordable')),['sidearm','glock17','makarov','ppk','cz82','beretta-84','p38','hipower','astra-600','p22','lcp-380']);
 assert.deepEqual(marketInventory({...wallet,balance:0},'pistols','affordable'),[]);
 assert.deepEqual(marketInventory({...wallet,balance:NaN},'pistols','affordable'),[]);
 assert.equal(JSON.stringify(wallet),before);
});

test('credit shortfall is shown only for insufficient funds',()=>{
 assert.equal(marketCreditShortfall({reason:'funds',price:500,balance:100}),400);
 assert.equal(marketCreditShortfall({reason:'funds',price:150,balance:100}),50);
 for(const plan of [null,{reason:'owned',price:500,balance:100},{reason:null,price:500,balance:500},{reason:'funds',price:100,balance:100},{reason:'funds',price:500,balance:NaN}])assert.equal(marketCreditShortfall(plan),null);
});

test('market stock uses finite counts and never inflates inconsistent assignments',()=>{
 const wallet={ownedWeapons:['mp5','usp'],equipmentUnits:{weapons:{mp5:1},accessories:{}}};
 const choices={Vega:{primary:'mp5'},Echo:{primary:'mp5'}},before=JSON.stringify([wallet,choices]);
 assert.deepEqual(marketWeaponStock(wallet,choices,'mp5'),{owned:1,assigned:2,available:0,shortage:1});
 assert.deepEqual(marketWeaponStock(wallet,choices,'usp'),{owned:0,assigned:0,available:0,shortage:0});
 assert.deepEqual(marketWeaponStock(null,{},'kyonshang'),{owned:2,assigned:0,available:2,shortage:0});
 assert.deepEqual(marketWeaponStock(wallet,{Vega:{primary:'mp5'}},'mp5'),{owned:1,assigned:1,available:0,shortage:0});
 assert.equal(JSON.stringify([wallet,choices]),before);
});

test('affordable includes another copy of an owned model and excludes starter equipment',()=>{
 const wallet={balance:1500,ownedWeapons:['kyonshang','service'],equipmentUnits:{weapons:{service:1}}};
 const result=ids(marketInventory(wallet,'pistols','affordable'));
 assert.ok(result.includes('service'));assert.ok(!result.includes('kyonshang'));
});

test('price ordering uses the same game price catalog and preserves filters',()=>{
 const wallet={balance:1050,ownedWeapons:['kyonshang','glock17']},before=JSON.stringify(wallet);
 const tag=id=>nexoUsedUnit(wallet,id)&&id!=='kyonshang'?nexoUsedUnit(wallet,id).price:weaponPrice(id),prices=items=>items.map(w=>tag(w.id));
 const ascending=prices(marketInventory(wallet,'pistols','all','price-asc'));
 assert.deepEqual(ascending,[...ascending].sort((a,b)=>a-b));
 assert.deepEqual(prices(marketInventory(wallet,'pistols','all','price-desc')),[...ascending].reverse());
 assert.deepEqual(prices(marketInventory(wallet,'pistols','affordable','price-asc')),['makarov','cz82','ppk','sidearm','glock17','p226','usp','service','beretta-84','p38','hipower','astra-600','p22','lcp-380','cz-p10','p99','usp-compact'].map(tag).filter(p=>p<=1050).sort((a,b)=>a-b));
 assert.deepEqual(prices(marketInventory(wallet,'pistols','owned','price-desc')),[tag('glock17'),0]);
 assert.deepEqual(marketInventory(wallet,'pistols','all','unknown'),marketInventory(wallet,'pistols'));
 assert.equal(JSON.stringify(wallet),before);
});

test('Joaquim assortment and vendor stock are explicitly priced, not the whole engine catalog',()=>{
 const expected=ARMORY.filter(w=>Object.hasOwn(WEAPON_PRICES,w.id));
 assert.deepEqual(NEXO_WEAPON_CATALOG,expected);
 assert.notEqual(NEXO_WEAPON_CATALOG,ARMORY);
 assert.ok(Object.isFrozen(NEXO_WEAPON_CATALOG));
 assert.deepEqual(Object.keys(normalizeVendorStock(null).weapons),expected.filter(w=>w.id!=='kyonshang').map(w=>w.id));
 for(const category of ['pistols','smgs'])assert.deepEqual(marketInventory(null,category),expected.filter(w=>w.category===category&&w.id!=='kyonshang'));
});
