import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,beginEconomyRunWithStock,settleEconomyRun,recoverLostContract,lostContractRecoveryStatus} from '../src/economy.js';
const setup=fields=>{
 const map=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,...fields})]]);
 const storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
 return {storage,map};
};
const request={rosterRevision:0,selectedIds:['Vega','Echo']};
const launch=(storage,req=request,issued=0)=>beginEconomyRunWithStock(storage,{},issued,undefined,0,undefined,undefined,undefined,req);
test('explicit personnel binding commits with the run and rejects a second launch',()=>{
 const {storage,map}=setup({}),result=launch(storage);
 assert.equal(result.accepted,true);
 assert.deepEqual(readEconomy(storage).personnelDeployment,{version:1,run:1,positions:[{slot:'Vega',serviceId:'Vega'},{slot:'Echo',serviceId:'Echo'}]});
 const raw=map.get(ECONOMY_KEY);
 assert.equal(beginEconomyRunWithStock(storage).reason,'personnel-active');
 assert.equal(map.get(ECONOMY_KEY),raw);
});
test('stale or unavailable personnel cannot debit stock or issue a run',()=>{
 const {storage,map}=setup({recruitment:{version:1,hired:[{id:'marea',serviceId:'merc-marea',signedAfterRun:0}]}});
 const raw=map.get(ECONOMY_KEY);
 assert.equal(launch(storage,{...request,rosterRevision:1}).reason,'personnel-stale');
 assert.equal(launch(storage,{...request,selectedIds:['merc-marea','Echo']}).reason,'invalid-selection');
 assert.equal(launch(storage,{...request,selectedIds:['Echo','Echo']}).reason,'invalid-selection');
 assert.equal(launch({...storage,setItem(){throw Error('quota');}}).reason,'storage');
 assert.equal(map.get(ECONOMY_KEY),raw);
});
test('settlement requires the bound identity evidence; corrupted active bindings fail closed',()=>{
 const {storage,map}=setup({});
 assert.ok(launch(storage).accepted);
 const raw=map.get(ECONOMY_KEY);
 assert.equal(settleEconomyRun(storage,1,{success:false}).accepted,false);
 assert.equal(settleEconomyRun(storage,1,{success:false},undefined,undefined,[{name:'Vega',serviceId:'merc-marea'},{name:'Echo',serviceId:'Echo'}]).accepted,false);
 assert.equal(map.get(ECONOMY_KEY),raw);
 const agents=[{name:'Vega',serviceId:'Vega'},{name:'Echo',serviceId:'Echo'}];
 assert.equal(settleEconomyRun(storage,1,{success:false},undefined,undefined,agents).accepted,true);
 assert.equal(Object.hasOwn(readEconomy(storage),'personnelDeployment'),false);
 const broken=setup({issued:1,settled:0,personnelDeployment:{version:1,run:2,positions:[]}});
 assert.equal(readEconomy(broken.storage).personnelDeployment,null);
 assert.equal(beginEconomyRunWithStock(broken.storage).reason,'personnel-active');
 assert.equal(settleEconomyRun(broken.storage,1,{success:false},undefined,undefined,agents).accepted,false);
});
test('legacy launch and settlement do not require new personnel data',()=>{
 const {storage}=setup({});
 assert.equal(beginEconomyRunWithStock(storage).accepted,true);
 assert.equal(Object.hasOwn(readEconomy(storage),'personnelDeployment'),false);
 assert.equal(settleEconomyRun(storage,1,{success:false}).accepted,true);
});

test('explicit lost-contract recovery can close a valid binding without issuing a payout',()=>{
 const {storage,map}=setup({});
 const job={id:'rook-warehouse',scenario:'warehouse-v1'};
 assert.equal(beginEconomyRunWithStock(storage,{},0,undefined,0,undefined,job,undefined,request).accepted,true);
 assert.equal(settleEconomyRun(storage,1,{success:false,funding:'salvage'},null,job).accepted,false);
 const valid=map.get(ECONOMY_KEY);
 const corrupted={...JSON.parse(valid),personnelDeployment:{version:1,run:2,positions:[]}};
 map.set(ECONOMY_KEY,JSON.stringify(corrupted));
 assert.equal(lostContractRecoveryStatus(storage).reason,'invalid-personnel');
 assert.equal(recoverLostContract(storage,1).accepted,false);
 map.set(ECONOMY_KEY,valid);
 const outcome=recoverLostContract(storage,1);
 assert.equal(outcome.accepted,true);
 assert.equal(outcome.payment.total,0);
 assert.equal(readEconomy(storage).settled,1);
 assert.equal(Object.hasOwn(readEconomy(storage),'personnelDeployment'),false);
});
