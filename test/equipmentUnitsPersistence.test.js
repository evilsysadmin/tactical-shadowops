import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,initializeEconomyLicenses,buyWeaponLicense,sellWeaponLicense,buyAccessoryLicense,sellAccessoryLicense,buyStockLots,beginEconomyRun,settleEconomyRun} from '../src/economy.js';
import {DEPLOYMENT_KEY} from '../src/deploymentLoadout.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('fresh wallet persists exactly two shared starter pistols',()=>{
 const s=storage();assert.equal(initializeEconomyLicenses(s).persisted,true);
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2},accessories:{}});
 assert.deepEqual(JSON.parse(s.getItem(ECONOMY_KEY)).equipmentUnits,readEconomy(s).equipmentUnits);
});
test('migration freezes legacy assigned copies and does not inflate explicit counts',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:700,ownedWeapons:['mp5'],ownedAccessories:['optic']}));
 s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:{Vega:{primary:'mp5',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'}}}));
 assert.equal(initializeEconomyLicenses(s).persisted,true);
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2,mp5:2},accessories:{optic:2}});
 s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:{Vega:{primary:'usp'},Echo:{primary:'usp'}}}));
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2,mp5:2},accessories:{optic:2}});
});
test('legacy transactions, consumable purchases and payouts preserve the same persistent unit ledger',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:3000,ownedWeapons:['kyonshang']}));assert.ok(buyWeaponLicense(s,'mp5').accepted);assert.ok(buyAccessoryLicense(s,'optic').accepted);
 assert.ok(buyStockLots(s,'norinco-surplus').accepted);
 const id=beginEconomyRun(s);assert.ok(settleEconomyRun(s,id,{success:true}).accepted);
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2,mp5:1},accessories:{optic:1}});
 assert.ok(sellWeaponLicense(s,'mp5').accepted);assert.ok(sellAccessoryLicense(s,'optic').accepted);
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2},accessories:{}});
 assert.deepEqual(readEconomy(s).ownedWeapons,['kyonshang']);assert.deepEqual(readEconomy(s).ownedAccessories,[]);
});
test('selling one migrated unassigned copy does not erase the remaining units or ownership',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:100,equipmentUnits:{weapons:{mp5:2},accessories:{optic:2}}}));
 assert.ok(sellWeaponLicense(s,'mp5').accepted);assert.ok(sellAccessoryLicense(s,'optic').accepted);
 assert.deepEqual(readEconomy(s).equipmentUnits,{weapons:{kyonshang:2,mp5:1},accessories:{optic:1}});
 assert.ok(readEconomy(s).ownedWeapons.includes('mp5'));assert.ok(readEconomy(s).ownedAccessories.includes('optic'));
 assert.equal(readEconomy(s).balance,1720);
});
test('failed storage writes leave the balance and finite ledger untouched',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:3000,ownedWeapons:['kyonshang']}));initializeEconomyLicenses(s);const before=readEconomy(s);
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(buyWeaponLicense(bad,'mp5').reason,'storage');assert.equal(buyAccessoryLicense(bad,'optic').reason,'storage');
 assert.deepEqual(readEconomy(s),before);
});
