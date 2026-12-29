import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,settleRent,repairShopKnown,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {MONTH,monthlyBill,monthsOwed,lightsOut,normalizeRentPaid,landladyNote} from '../src/upkeep.js';
import {oddJobs} from '../src/mercenarySideJobs.js';
const store=w=>{const m=new Map(w?[[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:500,issued:0,settled:0,...w})]]:[]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const work=(s,n)=>{for(let i=0;i<n;i++){const job=oddJobs(readEconomy(s))[0],run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);assert.ok(run.accepted);assert.ok(settleEconomyRun(s,run.id,{success:true,clean:true,shots:0,neutralized:0,funding:'salvage'},null,job).accepted);}};
test('a month goes by every four jobs and nothing leaves the safe by itself',()=>{
 const s=store();work(s,3);assert.equal(monthsOwed(readEconomy(s)),0);const before=readEconomy(s).balance,job=oddJobs(readEconomy(s))[0];work(s,1);
 const w=readEconomy(s),bill=monthlyBill(w);assert.equal(bill.months,1);assert.equal(bill.total,75);assert.equal(w.balance,before+job.pay);
 assert.ok(settleRent(s,1,75).accepted);assert.equal(readEconomy(s).balance,w.balance-75);assert.equal(monthsOwed(readEconomy(s)),0);
 assert.equal(settleRent(s,1,75).accepted,false,'never twice');work(s,4);assert.equal(monthsOwed(readEconomy(s)),1);
});
test('a wallet from before the rent starts clean and the next month still comes',()=>{
 const s=store({issued:50,settled:50});assert.equal(monthsOwed(readEconomy(s)),0);work(s,4);assert.equal(monthsOwed(readEconomy(s)),1);
});
test('three months and the lights go out; paying one brings them back; it never grows past that',()=>{
 const s=store({issued:30,settled:30,rentPaid:3});let w=readEconomy(s);assert.equal(monthsOwed(w),3);assert.ok(lightsOut(w));assert.equal(repairShopKnown(w,'crew'),false);assert.equal(repairShopKnown(w,'nexo'),true);
 assert.equal(settleRent(s,1,1).reason,'stale');assert.ok(settleRent(s,1,75).accepted);w=readEconomy(s);assert.equal(monthsOwed(w),2);assert.ok(repairShopKnown(w,'crew'));
 assert.ok(settleRent(s,2,150).accepted);assert.equal(monthsOwed(readEconomy(s)),0);assert.equal(readEconomy(s).balance,275);
});
test('no money is no dead end: the bill waits and work goes on',()=>{
 const s=store({issued:12,settled:12,rentPaid:0,balance:20});assert.equal(settleRent(s,1,75).reason,'funds');work(s,1);assert.ok(readEconomy(s).balance>=75);assert.ok(settleRent(s,1,75).accepted);
});
test('hired people are itemised and forged marks are refused',()=>{
 const w={settled:8,rentPaid:4,recruitment:{version:1,hired:[{id:'marea',serviceId:'x'},{id:'brick',serviceId:'y'}]}};
 assert.deepEqual(monthlyBill(w).items.map(i=>i.label),['Alquiler del piso','Luz y teléfono','Retén de Marea','Retén de Brick']);assert.equal(monthlyBill(w).total,105);
 assert.equal(monthlyBill({...w,companyCheckpoint:{roster:{fallen:[{serviceId:'x'}]}}}).items.length,3);
 for(const bad of [-1,99,'4',null,1.5])assert.equal(normalizeRentPaid(bad,20),20);assert.ok(landladyNote(1)&&landladyNote(3)!==landladyNote(1));assert.equal(MONTH,4);
});
