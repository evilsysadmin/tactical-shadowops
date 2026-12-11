import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRunWithStock,settleEconomyRun} from '../src/economy.js';
import {sideJobQuote,clientHistory} from '../src/mercenarySideJobs.js';
import {resolveSideJobSelection,sideJobLaunchUrl,sideJobSaveMatches} from '../src/mercenaryMissionContext.js';
const key='tactical-shadowops:economy:v1';
const job={id:'rook-warehouse',scenario:'warehouse-v1'};
const request={...job,terms:'negotiated'};
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,j)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
const finish=(s,id,success=true)=>settleEconomyRun(s,id,{success,funding:'salvage'},null,job);
function qualified(){const s=storage();s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:730,issued:7,settled:7,mercenary:{reputation:21,clients:{Rook:{attempts:7,completed:7,recent:[]}}}}));return s;}
test('negotiation requires both company reputation and actual client experience',()=>{
 const s=storage();
 assert.equal(sideJobQuote(readEconomy(s),job.id,'negotiated'),null);
 assert.equal(deploy(s,request).accepted,false);
 s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:0,settled:0,mercenary:{reputation:100}}));
 assert.equal(deploy(s,request).accepted,false);
 const q=qualified();
 assert.deepEqual(sideJobQuote(readEconomy(q),job.id,'negotiated'),{fee:108,terms:'negotiated'});
 assert.equal(sideJobQuote(readEconomy(q),'mantis-helix','negotiated'),null);
 assert.equal(deploy(q,{...job,terms:'custom',fee:999999}).accepted,false);
});
test('agreed fee is bound to the run, persisted and paid once',()=>{
 const s=qualified(),balance=readEconomy(s).balance;
 const launch=deploy(s,{...request,fee:999999});
 assert.equal(launch.accepted,true);
 assert.equal(readEconomy(s).mercenary.active.fee,108);
 assert.equal(readEconomy(s).mercenary.active.terms,'negotiated');
 const paid=finish(s,launch.id);
 assert.equal(paid.payment.total,108);
 assert.equal(readEconomy(s).balance,balance+108);
 assert.equal(clientHistory(readEconomy(s),'Rook').recent[0].paid,108);
 assert.equal(finish(s,launch.id).accepted,false);
});
test('failed negotiated contract pays nothing and records real outcome',()=>{
 const s=qualified(),before=readEconomy(s),run=deploy(s,request);
 assert.equal(finish(s,run.id,false).payment.total,0);
 assert.equal(readEconomy(s).balance,before.balance);
 assert.equal(clientHistory(readEconomy(s),'Rook').recent[0].paid,0);
});
test('legacy active runs still settle at base fee',()=>{
 const s=storage(),run=deploy(s,job);const raw=JSON.parse(s.getItem(key));delete raw.mercenary.active.fee;s.setItem(key,JSON.stringify(raw));
 assert.equal(finish(s,run.id).payment.total,90);
});
test('reload must match negotiated terms in URL, snapshot and wallet',()=>{
 const s=qualified(),run=deploy(s,request);
 const url=new URL(sideJobLaunchUrl('https://example.test/game?sidejob_terms=negotiated',job,'negotiated'));
 const selection=resolveSideJobSelection(url.searchParams,job.scenario,[job]);
 const saved={scenario:job.scenario,sideJobId:job.id,sideJobTerms:'negotiated',economyRun:run.id};
 assert.equal(sideJobSaveMatches(saved,selection,readEconomy(s)),true);
 assert.equal(sideJobSaveMatches({...saved,sideJobTerms:undefined},selection,readEconomy(s)),false);
 url.searchParams.delete('sidejob_terms');
 assert.equal(sideJobSaveMatches(saved,resolveSideJobSelection(url.searchParams,job.scenario,[job]),readEconomy(s)),false);
 assert.equal(resolveSideJobSelection(new URLSearchParams('sidejob_terms=negotiated'),job.scenario,[job]).requested,true);
});
