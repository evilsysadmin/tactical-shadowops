import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun,buyEquipmentUnit,sellEquipmentUnit,ECONOMY_KEY} from '../src/economy.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
const choices={Vega:{primary:'kyonshang'},Echo:{primary:'kyonshang'}};
test('deployment reserves stable serials atomically with the run and preserves them across reload',()=>{
 const s=storage(),first=beginEconomyRunWithStock(s,{},0,choices);
 assert.equal(first.accepted,true);
 assert.equal(first.record.weaponDeployment.run,first.id);
 const serials=first.record.weaponDeployment.assignments;
 assert.notEqual(serials.Vega.primary,serials.Echo.primary);
 assert.deepEqual(readEconomy(s).weaponDeployment,first.record.weaponDeployment);
 assert.equal(settleEconomyRun(s,first.id,{success:false}).accepted,true);
 const next=beginEconomyRunWithStock(s,{},first.id,choices);
 assert.deepEqual(next.record.weaponDeployment.assignments,serials);
});
test('failed or stale deployments never allocate an extra run',()=>{
 const s=storage(),first=beginEconomyRunWithStock(s,{},0,choices);
 assert.equal(beginEconomyRunWithStock(s,{},0,choices).reason,'stale');
 assert.equal(beginEconomyRunWithStock(s,{},1,{Vega:{primary:'mp5'}}).accepted,false);
 assert.equal(readEconomy(s).issued,first.id);
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(beginEconomyRunWithStock(blocked,{},1,choices).reason,'storage');
 assert.deepEqual(readEconomy(s).weaponDeployment,first.record.weaponDeployment);
});
test('a reserved unit cannot be sold during its active operation; settled obsolete bindings can be released',()=>{
 const s=storage();s.setItem(ECONOMY_KEY,JSON.stringify({version:1,balance:5000}));
 assert.equal(buyEquipmentUnit(s,'weapons','mp5').accepted,true);
 const run=beginEconomyRunWithStock(s,{},0,{...choices,Vega:{primary:'mp5'}});
 assert.equal(run.accepted,true);
 assert.equal(sellEquipmentUnit(s,'weapons','mp5').accepted,false);
 assert.equal(settleEconomyRun(s,run.id,{success:false}).accepted,true);
 assert.equal(sellEquipmentUnit(s,'weapons','mp5').accepted,true);
 assert.equal(readEconomy(s).weaponDeployment.assignments.Vega.primary,null);
});
