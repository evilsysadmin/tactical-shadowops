import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,buyAccessoryLicense,sellAccessoryLicense,buyWeaponLicense,beginEconomyRun,settleEconomyRun} from '../src/economy.js';
import {DEPLOYMENT_KEY} from '../src/deploymentLoadout.js';
import {normalizeAccessoryLicenses,purchaseAccessory,sellAccessory} from '../src/accessoryEconomy.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('legacy wallets retain credits, weapons and settlement IDs without free accessories',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:800,issued:5,settled:4,ownedWeapons:['mp5']}));
 const record=readEconomy(s);assert.deepEqual(record.ownedAccessories,[]);assert.ok(record.ownedWeapons.includes('mp5'));assert.equal(record.balance,800);assert.equal(record.issued,5);assert.equal(record.settled,4);
 assert.deepEqual(normalizeAccessoryLicenses(['optic','optic','missing',null,'suppressor']),['suppressor','optic']);
});
test('accessory purchases and sales share the wallet with weapons and payouts',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:3000,ownedWeapons:['kyonshang']}));assert.equal(buyAccessoryLicense(s,'suppressor').record.balance,2100);
 assert.equal(buyAccessoryLicense(s,'suppressor').reason,'owned');
 assert.equal(buyWeaponLicense(s,'mp5').record.balance,150);
 assert.equal(buyAccessoryLicense(s,'optic').reason,'funds');
 const id=beginEconomyRun(s);assert.equal(settleEconomyRun(s,id,{success:true}).record.balance,450);
 assert.deepEqual(readEconomy(s).ownedAccessories,['suppressor']);
 const sold=sellAccessoryLicense(s,'suppressor');assert.equal(sold.refund,540);assert.equal(sold.record.balance,990);
 assert.equal(sellAccessoryLicense(s,'suppressor').reason,'not-owned');assert.deepEqual(readEconomy(s).ownedAccessories,[]);assert.ok(readEconomy(s).ownedWeapons.includes('mp5'));
});
test('sales reject saved and live assignments, malformed IDs and failed writes',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:3000,ownedWeapons:['kyonshang']}));buyAccessoryLicense(s,'optic');
 for(const name of ['Vega','Echo'])for(const slot of ['primaryAccessory','secondaryAccessory'])assert.equal(sellAccessoryLicense(s,'optic',{[name]:{[slot]:'optic'}}).reason,'equipped');
 s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:{Echo:{secondaryAccessory:'optic'}}}));assert.equal(sellAccessoryLicense(s,'optic').reason,'equipped');
 const bad={getItem:s.getItem,setItem(){throw Error('quota');}};assert.equal(buyAccessoryLicense(bad,'extended-mag').reason,'storage');assert.equal(readEconomy(s).balance,2250);
 assert.equal(purchaseAccessory({balance:1000},'__proto__').reason,'unknown');
 assert.equal(sellAccessory({balance:Number.MAX_SAFE_INTEGER,ownedAccessories:['optic']},'optic').reason,'overflow');
});
