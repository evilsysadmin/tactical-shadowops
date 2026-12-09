import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeGadgetStock,tradeJammers,reserveJammers,JAMMER_MARKET,jammerDeploymentPlan} from '../src/gadgetStock.js';
import {ECONOMY_KEY,readEconomy,tradeJammerStock,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
const storage=()=>{const m=new Map([[ECONOMY_KEY,JSON.stringify({version:1,balance:1000})]]);return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('legacy stock has no free owned gadgets and malformed or depleted vendor counts cannot replenish',()=>{
 assert.deepEqual(normalizeGadgetStock(undefined),{jammers:0,vendorJammers:6});
 assert.deepEqual(normalizeGadgetStock({jammers:-1,vendorJammers:0}),{jammers:0,vendorJammers:0});
 assert.deepEqual(normalizeGadgetStock({jammers:Infinity,vendorJammers:'6'}),{jammers:0,vendorJammers:0});
});
test('trade is finite and immutable; resale uses existing depreciation',()=>{
 const w={balance:1000},p=tradeJammers(w,6);assert.ok(p.accepted);assert.equal(p.record.balance,1000-6*JAMMER_MARKET.price);assert.equal(p.record.gadgetStock.vendorJammers,0);assert.equal(tradeJammers(p.record).reason,'sold-out');
 const sale=tradeJammers(p.record,1,true);assert.equal(sale.refund,36);assert.equal(sale.record.gadgetStock.jammers,5);assert.equal(sale.record.gadgetStock.vendorJammers,1);assert.deepEqual(w,{balance:1000});
 for(const q of [-1,0,1.5,NaN,Infinity,'2'])assert.equal(tradeJammers(w,q).reason,'quantity');
 assert.equal(tradeJammers({balance:0}).reason,'funds');assert.equal(reserveJammers(p.record,3).reason,'quantity');
});
test('reservation is atomic with run ID and survives settlement without minting charges',()=>{
 const s=storage();assert.ok(tradeJammerStock(s,2).accepted);const before=readEconomy(s);
 assert.equal(beginEconomyRunWithStock(s,{},before.issued,undefined,3).accepted,false);assert.deepEqual(readEconomy(s),before);
 const run=beginEconomyRunWithStock(s,{},before.issued,undefined,2);assert.ok(run.accepted);assert.equal(run.reservedJammers,2);
 assert.equal(readEconomy(s).gadgetStock.jammers,0);assert.equal(beginEconomyRunWithStock(s,{},before.issued,undefined,2).reason,'stale');
 assert.equal(beginEconomyRunWithStock(s,{},run.id,undefined,1).reason,'stock');
 assert.ok(settleEconomyRun(s,run.id,{success:true}).accepted);assert.equal(readEconomy(s).gadgetStock.jammers,0);assert.equal(settleEconomyRun(s,run.id,{success:true}).accepted,false);
});
test('storage failure cannot debit stock or issue an unpersisted run',()=>{
 const s=storage();assert.ok(tradeJammerStock(s,1).accepted);const before=readEconomy(s),bad={getItem:s.getItem,setItem(){throw Error('quota');}};
 assert.equal(tradeJammerStock(bad,1).reason,'storage');assert.equal(beginEconomyRunWithStock(bad,{},before.issued,undefined,1).reason,'storage');assert.deepEqual(readEconomy(s),before);
});


test('briefing selection allocates at most one purchased charge per operative and none in realtime',()=>{
 const s=storage();assert.ok(tradeJammerStock(s,1).accepted);const wallet=readEconomy(s);
 assert.deepEqual(jammerDeploymentPlan(wallet,'turns',[false,true]),{ok:true,quantity:1,allocation:[false,true]});
 assert.equal(jammerDeploymentPlan(wallet,'turns',[true,true]).ok,false);
 assert.deepEqual(jammerDeploymentPlan(wallet,'realtime',[true,true]),{ok:true,quantity:0,allocation:[false,false]});
 assert.equal(jammerDeploymentPlan(wallet,'turns',[1,false]).ok,false);
});
