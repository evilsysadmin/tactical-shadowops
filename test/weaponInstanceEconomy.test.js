import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,buyEquipmentUnit,sellEquipmentUnit,beginEconomyRun,settleEconomyRun,ECONOMY_KEY} from '../src/economy.js';
import {squadStock} from '../src/squadStockView.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
test('wallet migration and extracted stock share one persistent identity ledger',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:5000}));
 const initial=readEconomy(s);assert.equal(initial.weaponInstances.items.length,2);
 const run=beginEconomyRun(s);
 const result=settleEconomyRun(s,run,{success:true,salvage:[{group:'weapons',id:'mp5',quantity:1}]});
 assert.equal(result.accepted,true);
 const next=readEconomy(s);assert.equal(next.equipmentUnits.weapons.mp5,1);
 assert.deepEqual(next.weaponInstances.items.slice(0,2),initial.weaponInstances.items);
 const serial=next.weaponInstances.items.find(i=>i.model==='mp5').serial;
 assert.equal(sellEquipmentUnit(s,'weapons','mp5').accepted,true);
 assert.equal(buyEquipmentUnit(s,'weapons','mp5').accepted,true);
 const last=readEconomy(s);assert.ok(last.weaponInstances.items.find(i=>i.model==='mp5').serial>serial);
 assert.equal(squadStock(last)[0].items.find(i=>i.id==='mp5').instances.length,1);
});
test('invalid saved ledger is not silently replaced or charged on purchase',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:5000,weaponInstances:null}));
 assert.equal(readEconomy(s).weaponInstances,null);
 const result=buyEquipmentUnit(s,'weapons','mp5');assert.equal(result.accepted,false);
 assert.equal(readEconomy(s).balance,5000);
 assert.equal(squadStock(readEconomy(s))[0].items[0].instances,null);
});
