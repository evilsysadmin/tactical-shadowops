import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {SIDE_JOBS,clientConcessionStatus,sideJobQuote} from '../src/mercenarySideJobs.js';
import {advanceQuote} from '../src/mercenaryAdvances.js';
const key='tactical-shadowops:economy:v1';
const job=id=>SIDE_JOBS.find(j=>j.id===id);
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
function finish(s,id,success=true){
 const j=job(id),run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
 assert.equal(run.accepted,true);
 assert.equal(settleEconomyRun(s,run.id,{success,funding:'salvage'},null,j).accepted,true);
}
test('distinct real Rook contracts earn advance then counteroffer without grinding reputation',()=>{
 const s=storage(),first='rook-warehouse',second='rook-docks',third='rook-warehouse-audit';
 assert.equal(advanceQuote(readEconomy(s),first),null);
 finish(s,first);
 let w=readEconomy(s);
 assert.equal(w.mercenary.reputation,3);
 assert.equal(advanceQuote(w,second).amount,57);
 assert.equal(sideJobQuote(w,second,'negotiated'),null);
 finish(s,second);
 w=readEconomy(s);
 assert.equal(w.mercenary.reputation,6);
 assert.equal(sideJobQuote(w,third,'negotiated').fee,384);
 assert.equal(sideJobQuote(w,first,'negotiated'),null);
 assert.equal(clientConcessionStatus(w,'Iris').advance,false);
 const run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,{...job(third),terms:'negotiated'});
 assert.equal(run.accepted,true);
 assert.equal(readEconomy(s).mercenary.active.fee,384);
 assert.equal(settleEconomyRun(s,run.id,{success:true,funding:'salvage',downloadedComputers:['computer-hall'],disabledBreakers:['breaker-east']},null,job(third)).payment.total,384);
});
test('failure suspends concessions but standard offers remain legal',()=>{
 const s=storage();
 finish(s,'rook-warehouse');finish(s,'rook-docks',false);
 const w=readEconomy(s);
 assert.deepEqual(clientConcessionStatus(w,'Rook'),{advance:false,negotiated:false,reason:'trust'});
 assert.equal(clientConcessionStatus(w,'Iris').reason,'new-client');
 // Failed predecessor does not unlock its linked job.
 assert.equal(sideJobQuote(w,'rook-warehouse-audit'),null);
 const highRep={...w,mercenary:{...w.mercenary,reputation:100}};
 assert.equal(sideJobQuote(highRep,'rook-docks-blackout').fee,410);
 assert.equal(sideJobQuote(highRep,'rook-docks-blackout','negotiated'),null);
 assert.equal(advanceQuote(highRep,'rook-docks-blackout'),null);
});
test('legacy history, Helix restrictions and debt remain authoritative',()=>{
 const s=storage();
 s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:5,settled:5,mercenary:{reputation:100,clients:{Rook:{attempts:2,completed:2,recent:[]},Mantis:{attempts:2,completed:2,recent:[]}},story:{helix:{run:3,choice:'cipher',completedRun:5}}},mercenaryFinance:{debt:20}}));
 const w=readEconomy(s);
 assert.equal(clientConcessionStatus(w,'Rook').negotiated,true);
 assert.equal(clientConcessionStatus(w,'Mantis').reason,'narrative');
 assert.equal(advanceQuote(w,'rook-warehouse'),null);
 assert.equal(sideJobQuote(w,'mantis-helix','negotiated'),null);
 assert.equal(sideJobQuote(w,'mantis-helix').fee,300);
});
