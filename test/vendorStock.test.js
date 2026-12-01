import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVendorStock,vendorQuantity} from '../src/vendorStock.js';
import {ECONOMY_KEY,readEconomy,buyEquipmentUnit,sellEquipmentUnit,buyStockLots,sellStockLots} from '../src/economy.js';
import {marketInventory} from '../src/marketInventory.js';
const storage=()=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,balance:10000})]]);return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('vendor stock is finite, persists zero, and sales replenish exactly one unit',()=>{
 const s=storage(),group='weapons',id='service',initial=vendorQuantity(readEconomy(s),group,id);
 assert.equal(initial,3);
 for(let i=0;i<initial;i++)assert.ok(buyEquipmentUnit(s,group,id).accepted);
 const before=readEconomy(s);assert.equal(vendorQuantity(before,group,id),0);
 assert.equal(buyEquipmentUnit(s,group,id).reason,'sold-out');assert.deepEqual(readEconomy(s),before);
 assert.ok(sellEquipmentUnit(s,group,id).accepted);assert.equal(vendorQuantity(readEconomy(s),group,id),1);
});
test('accessory and consumable purchases share finite vendor inventory and atomic writes',()=>{
 const s=storage();assert.ok(buyEquipmentUnit(s,'accessories','optic').accepted);
 assert.equal(vendorQuantity(readEconomy(s),'accessories','optic'),2);
 assert.ok(buyStockLots(s,'service-standard',8).accepted);
 assert.equal(buyStockLots(s,'service-standard').reason,'sold-out');
 assert.ok(sellStockLots(s,'service-standard',2).accepted);
 assert.equal(vendorQuantity(readEconomy(s),'ammo','service-standard'),2);
 const before=readEconomy(s),bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(buyStockLots(bad,'service-standard').reason,'storage');assert.deepEqual(readEconomy(s),before);
});
test('availability sorting and explicit stock never silently replenish sold-out items',()=>{
 const wallet={balance:1000,vendorStock:normalizeVendorStock({weapons:{service:0,sidearm:2,glock17:1}})};
 assert.equal(vendorQuantity(wallet,'weapons','service'),0);
 assert.equal(marketInventory(wallet,'pistols','all','availability')[0].id,'sidearm');
 assert.ok(!marketInventory(wallet,'pistols','affordable').some(w=>w.id==='service'));
 assert.equal(vendorQuantity(wallet,'weapons','__proto__'),0);
});
