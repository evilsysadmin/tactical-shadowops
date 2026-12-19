import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {clientHistory,sideJobOffers,CLIENT_HISTORY_LIMIT} from '../src/mercenarySideJobs.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
const rook={id:'rook-warehouse',scenario:'warehouse-v1'};
const docks={id:'rook-docks',scenario:'docks-v1'};
const mantis={id:'mantis-helix',scenario:'lab-v1'};
const deploy=(s,job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const finish=(s,id,job,success=true)=>settleEconomyRun(s,id,{success,funding:'salvage'},null,job);
const play=(s,job,success=true)=>{const launch=deploy(s,job);assert.equal(launch.accepted,true);const result=finish(s,launch.id,job,success);assert.equal(result.accepted,true);return result;};
test('legacy reputation does not invent a client relationship',()=>{
 const s=storage();s.setItem('tactical-shadowops:economy:v1',JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:20,settled:20,mercenary:{reputation:15}}));
 assert.equal(clientHistory(readEconomy(s),'Rook'),null);
 assert.equal(clientHistory(readEconomy(s),'Mantis'),null);
 assert.equal(clientHistory(readEconomy(s),'unknown'),null);
});
test('settled successes and failures have separate client records and actual payment',()=>{
 // Established standing, so Mantis is offered without first clearing the street work.
 const s=storage();s.setItem('tactical-shadowops:economy:v1',JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:15}}));
 play(s,rook);play(s,docks,false);
 assert.equal(sideJobOffers(readEconomy(s)).some(j=>j.id===mantis.id),true);
 play(s,mantis);
 const record=readEconomy(s),r=clientHistory(record,'Rook'),m=clientHistory(record,'Mantis');
 assert.deepEqual([r.attempts,r.completed,r.failed],[2,1,1]);
 assert.deepEqual([m.attempts,m.completed,m.failed],[1,1,0]);
 assert.deepEqual(r.recent.map(x=>[x.success,x.paid]),[[false,0],[true,90]]);
 assert.deepEqual(m.recent.map(x=>[x.success,x.paid]),[[true,300]]);
});
test('reload, free work and replay cannot erase or manufacture client history',()=>{
 const s=storage();const done=play(s,rook);
 const before=clientHistory(readEconomy(s),'Rook');
 assert.equal(finish(s,done.record.settled,rook).accepted,false);
 const free=beginEconomyRun(s);assert.equal(settleEconomyRun(s,free,{success:true,funding:'salvage'}).accepted,true);
 assert.deepEqual(clientHistory(readEconomy(s),'Rook'),before);
 assert.equal(deploy(s,rook).accepted,false);
 const id=deploy(s,docks).id;
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(finish(blocked,id,docks).accepted,false);
 assert.deepEqual(clientHistory(readEconomy(s),'Rook'),before);
 assert.equal(finish(s,id,docks).accepted,true);
 assert.equal(clientHistory(readEconomy(s),'Rook').attempts,2);
});
test('recent history remains bounded and ordered while lifetime counters persist',()=>{
 const s=storage();s.setItem('tactical-shadowops:economy:v1',JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:12,settled:12,mercenary:{reputation:36,clients:{Rook:{attempts:12,completed:12,recent:Array.from({length:12},(_,i)=>({id:rook.id,run:12-i,success:true,paid:90}))}}}}));
 assert.equal(deploy(s,rook).accepted,false);
 const row=clientHistory(readEconomy(s),'Rook');
 assert.equal(row.attempts,12);assert.equal(row.completed,12);
 assert.equal(row.recent.length,CLIENT_HISTORY_LIMIT);
 assert.deepEqual(row.recent.map(x=>x.run),[12,11,10,9,8,7,6,5]);
});
