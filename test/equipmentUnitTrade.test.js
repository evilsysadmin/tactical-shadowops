import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,buyEquipmentUnit,sellEquipmentUnit} from '../src/economy.js';
import {nexoUsedUnit} from '../src/vendorStock.js';
import {DEPLOYMENT_KEY} from '../src/deploymentLoadout.js';
import {equipmentUnitTradePlan} from '../src/equipmentUnitTrade.js';
const storage=(balance=6000)=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,balance,ownedWeapons:['kyonshang']})]]);return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('repeat purchases debit exactly one unit each and survive the historical starting balance',()=>{
 const s=storage();
 assert.ok(buyEquipmentUnit(s,'weapons','service').accepted);
 assert.ok(buyEquipmentUnit(s,'weapons','service').accepted);
 const used=nexoUsedUnit(readEconomy(s),'service');assert.equal(readEconomy(s).balance,6000-2*used.price);
 assert.ok(used.condition>=36&&used.condition<=68&&used.price<1500);
 assert.ok(readEconomy(s).weaponInstances.items.filter(i=>i.model==='service').every(i=>i.condition===used.condition));
 assert.equal(readEconomy(s).equipmentUnits.weapons.service,2);
 assert.ok(readEconomy(s).ownedWeapons.includes('service'));
});
test('sale releases one free unit and protects saved and live assignments',()=>{
 const s=storage();buyEquipmentUnit(s,'weapons','service');buyEquipmentUnit(s,'weapons','service');
 s.setItem(DEPLOYMENT_KEY,JSON.stringify({version:1,choices:{Vega:{primary:'service'}}}));
 assert.equal(sellEquipmentUnit(s,'weapons','service',{Echo:{primary:'service'}}).reason,'equipped');
 assert.ok(sellEquipmentUnit(s,'weapons','service',{Vega:{primary:'service'}}).accepted);
 assert.equal(readEconomy(s).equipmentUnits.weapons.service,1);
 assert.equal(sellEquipmentUnit(s,'weapons','service').reason,'equipped');
 const {price}=nexoUsedUnit(readEconomy(s),'service'),gained=readEconomy(s).balance-(6000-2*price);assert.ok(gained>0&&gained<price*.75,'worn units resell for much less');
});
test('accessory units use the same persistent transaction and failed writes are atomic',()=>{
 const s=storage();buyEquipmentUnit(s,'accessories','optic');buyEquipmentUnit(s,'accessories','optic');
 assert.equal(readEconomy(s).equipmentUnits.accessories.optic,2);
 assert.ok(sellEquipmentUnit(s,'accessories','optic',{Echo:{primaryAccessory:'optic'}}).accepted);
 const before=readEconomy(s),bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(buyEquipmentUnit(bad,'accessories','optic').reason,'storage');
 assert.deepEqual(readEconomy(s),before);
});
test('invalid plans and starter equipment never change credits or inventory',()=>{
 const s=storage(100),before=readEconomy(s);
 assert.equal(buyEquipmentUnit(s,'weapons','service').reason,'funds');
 assert.equal(buyEquipmentUnit(s,'weapons','kyonshang').reason,'starter');
 assert.equal(sellEquipmentUnit(s,'weapons','kyonshang').reason,'minimum-kit');
 assert.equal(sellEquipmentUnit(s,'weapons','service').reason,'not-owned');
 assert.equal(buyEquipmentUnit(s,'__proto__','service').reason,'unknown');
 assert.equal(equipmentUnitTradePlan({balance:1},'weapons','missing','buy').reason,'unknown');
 assert.deepEqual(readEconomy(s),before);
});
