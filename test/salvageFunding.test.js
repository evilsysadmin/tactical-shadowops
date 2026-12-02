import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {beginEconomyRun,settleEconomyRun,readEconomy,sellEquipmentUnit,missionPayment} from '../src/economy.js';
import {accessoryResalePrice} from '../src/accessoryCatalog.js';

test('cache-enabled operation has no automatic credits even with every bonus',()=>{
 const sim=makeSim(MAP);
 sim.state.phase='won';
 sim.state.objectiveSalvageRecovered=true;
 const report=missionReport(sim.state);
 assert.equal(report.funding,'salvage');
 assert.deepEqual(missionPayment({...report,clean:true,ghost:true,intelSecured:true},{fulfilled:true}),{items:[],total:0});
 assert.equal(missionPayment({success:true}).total,300,'legacy unfinished mission retains old contract');
});
test('salvage-funded extraction stores gear without creating credits; actual sale funds squad',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const run=beginEconomyRun(storage),initial=readEconomy(storage).balance;
 const report={success:true,funding:'salvage',clean:true,ghost:true,intelSecured:true,salvage:[{group:'accessories',id:'optic',quantity:1}]};
 const result=settleEconomyRun(storage,run,report,{fulfilled:true});
 assert.equal(result.accepted,true);
 assert.equal(result.payment.total,0);
 assert.equal(readEconomy(storage).balance,initial);
 assert.equal(readEconomy(storage).equipmentUnits.accessories.optic,1);
 assert.equal(settleEconomyRun(storage,run,report).accepted,false);
 const sale=sellEquipmentUnit(storage,'accessories','optic');
 assert.equal(sale.accepted,true);
 assert.equal(readEconomy(storage).balance,initial+accessoryResalePrice('optic'));
 assert.equal(sellEquipmentUnit(storage,'accessories','optic').accepted,false);
});
