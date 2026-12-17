import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {recordWeaponService} from '../src/weaponServiceRecord.js';
import {validWeaponServiceRecord} from '../src/weaponServiceValidation.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
const agents=[{name:'Vega',serviceId:'merc-marea'},{name:'Echo',serviceId:'Echo'}];
test('serial service is committed exactly once with settlement and preserves separate unused copies',()=>{
 const s=storage(),run=beginEconomyRunWithStock(s,{},0,{Vega:{primary:'kyonshang'},Echo:{primary:'kyonshang'}});
 assert.ok(run.accepted);
 const serial=run.record.weaponDeployment.assignments.Vega.primary,other=run.record.weaponDeployment.assignments.Echo.primary;
 const report={success:false,equipmentUse:{Vega:{primary:17,secondary:0}}};
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(settleEconomyRun(blocked,run.id,report,null,undefined,agents).accepted,false);
 assert.equal(readEconomy(s).weaponInstances.items.find(i=>i.serial===serial).serviceRecord,undefined);
 assert.ok(settleEconomyRun(s,run.id,report,null,undefined,agents).accepted);
 const wallet=readEconomy(s),record=wallet.weaponInstances.items.find(i=>i.serial===serial).serviceRecord;
 assert.deepEqual(record,{deployments:1,successes:0,uses:17,lastRun:1,operators:[{serviceId:'merc-marea',deployments:1,uses:17}]});
 assert.equal(wallet.weaponInstances.items.find(i=>i.serial===other).serviceRecord.uses,0);
 assert.ok(validWeaponServiceRecord(record));
 assert.equal(settleEconomyRun(s,run.id,report,null,undefined,agents).accepted,false);
 assert.deepEqual(readEconomy(s).weaponInstances.items.find(i=>i.serial===serial).serviceRecord,record);
});
test('service history needs exact real identity and deployment, ignores missing snapshots and replay',()=>{
 const s=storage(),run=beginEconomyRunWithStock(s,{},0,{Vega:{primary:'kyonshang'},Echo:{primary:'kyonshang'}});
 const ledger=run.record.weaponInstances,binding=run.record.weaponDeployment,report={success:true};
 assert.equal(recordWeaponService(ledger,binding,1,report,undefined),ledger);
 assert.equal(recordWeaponService(ledger,binding,1,report,agents,{version:1,run:1,positions:[{slot:'Vega',serviceId:'Vega'},{slot:'Echo',serviceId:'Echo'}]}),ledger);
 const next=recordWeaponService(ledger,binding,1,report,agents);
 assert.deepEqual(recordWeaponService(next,binding,1,report,agents),next);
 assert.equal(validWeaponServiceRecord({...next.items[0].serviceRecord,successes:9}),false);
});

import {weaponServiceSummary} from '../src/weaponServiceView.js';
test('inspection projects only recorded service and resolves recruited identity rather than seat',()=>{
 const serviceRecord={deployments:2,successes:1,uses:17,lastRun:3,operators:[{serviceId:'merc-marea',deployments:1,uses:17},{serviceId:'op-vega-2',deployments:1,uses:0}]};
 const unit={serial:1,serviceRecord};
 const summary=weaponServiceSummary(unit,{});
 assert.equal(summary.operators[0].name,'Marea');assert.equal(summary.operators[1].name,'op-vega-2');
 assert.equal(summary.deployments,2);assert.equal(summary.uses,17);
 assert.equal(weaponServiceSummary({...unit,identified:false},{}),null);
 assert.equal(weaponServiceSummary({serial:2},{}),null);
 assert.equal(weaponServiceSummary({...unit,serviceRecord:{...serviceRecord,successes:3}},{}),null);
});
