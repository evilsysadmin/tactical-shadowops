import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {clientHistory,sideJobOffers,CLIENT_HISTORY_LIMIT} from '../src/mercenarySideJobs.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
const rook={id:'rook-warehouse',scenario:'warehouse-v1'};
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
 const s=storage();
 for(let i=0;i<5;i++)play(s,rook);
 assert.equal(sideJobOffers(readEconomy(s)).some(j=>j.id===mantis.id),true);
 play(s,mantis);
 play(s,mantis,false);
 const record=readEconomy(s),r=clientHistory(record,'Rook'),m=clientHistory(record,'Mantis');
 assert.deepEqual([r.attempts,r.completed,r.failed],[5,5,0]);
 assert.deepEqual([m.attempts,m.completed,m.failed],[2,1,1]);
 assert.deepEqual(m.recent.map(x=>[x.success,x.paid]),[[false,0],[true,300]]);
});
test('reload, free work and replay cannot erase or manufacture client history',()=>{
 const s=storage();const done=play(s,rook);
 const before=clientHistory(readEconomy(s),'Rook');
 assert.equal(finish(s,done.record.settled,rook).accepted,false);
 const free=beginEconomyRun(s);assert.equal(settleEconomyRun(s,free,{success:true,funding:'salvage'}).accepted,true);
 assert.deepEqual(clientHistory(readEconomy(s),'Rook'),before);
 const id=deploy(s,rook).id;
 const blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(finish(blocked,id,rook).accepted,false);
 assert.deepEqual(clientHistory(readEconomy(s),'Rook'),before);
 assert.equal(finish(s,id,rook).accepted,true);
 assert.equal(clientHistory(readEconomy(s),'Rook').attempts,2);
});
test('recent history remains bounded and ordered while lifetime counters persist',()=>{
 const s=storage();for(let i=0;i<12;i++)play(s,rook);
 const row=clientHistory(readEconomy(s),'Rook');
 assert.equal(row.attempts,12);assert.equal(row.completed,12);
 assert.equal(row.recent.length,CLIENT_HISTORY_LIMIT);
 assert.deepEqual(row.recent.map(x=>x.run),[12,11,10,9,8,7,6,5]);
});
