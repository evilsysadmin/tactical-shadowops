import test from 'node:test';
import assert from 'node:assert/strict';
import {ECONOMY_KEY,readEconomy,quoteSupplyRequest,orderSupply,markSupplyMessagesRead,beginEconomyRun,settleEconomyRun,tradeWithBroker,tradeWithNexo,changeMagazines} from '../src/economy.js';
import {brokerOffers,buyFromBroker,brokerById} from '../src/brokers.js';
import {requestMessages,requestedOffer,requestQuote,placeBrokerRequest,settleBrokerRequests,normalizeBrokerRequests} from '../src/brokerRequests.js';
import {nexoOffers} from '../src/nexoShelf.js';
const setup=(settled=0,extra={})=>{const map=new Map([[ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:5000,issued:settled,settled,mercenary:{reputation:12,clients:{Rook:{attempts:3,completed:3,recent:[]}}},brokerTies:{chata:{trust:3}},nexoReputation:{version:1,wins:8,recent:[3,3,3,3,3]},...extra})]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const run=s=>{const id=beginEconomyRun(s);assert.ok(id);assert.ok(settleEconomyRun(s,id,{success:false,funding:'salvage'}).accepted);};
test('BBS can request material remotely, charges only the search fee, and responds after the next operation',()=>{
 const s=setup(),q=quoteSupplyRequest(s,'chata','magazine','beretta-81',3);assert.ok(q.ok);assert.equal(q.quantity,3);
 assert.equal(orderSupply(s,'chata','magazine','beretta-81',{...q,fee:q.fee+1}).reason,'stale');
 const before=readEconomy(s);assert.ok(orderSupply(s,'chata','magazine','beretta-81',{...q,message:'Hola, <necesito> una Beretta 81'}).accepted);const waiting=readEconomy(s);assert.equal(waiting.balance,before.balance-q.fee);assert.equal(requestedOffer(waiting,'chata'),null);assert.deepEqual(requestMessages(waiting),[]);assert.equal(quoteSupplyRequest(s,'chata','magazine','beretta-81').reason,'pending');
 run(s);const ready=readEconomy(s),messages=requestMessages(ready);assert.equal(messages.length,1);assert.equal(messages[0].quantity,3);assert.equal(messages[0].message,'Hola, necesito una Beretta 81');assert.equal(messages[0].read,false);assert.equal(ready.balance,before.balance-q.fee);assert.equal(markSupplyMessagesRead(s),true);assert.equal(requestMessages(readEconomy(s))[0].read,true);
 if(messages[0].found){const offer=requestedOffer(ready,'chata');assert.equal(offer.price,q.price);assert.equal(tradeWithBroker(s,'buy','chata',offer.id,offer.price).reason,'elsewhere');const deal=buyFromBroker({...ready,away:{city:'Madrid'}},'chata',offer.id,offer.price);assert.ok(deal.accepted);assert.equal(deal.record.magazines['beretta-81'],(ready.magazines['beretta-81']??0)+3);assert.equal(deal.record.balance,ready.balance-q.price);assert.equal(requestedOffer(deal.record,'chata'),null);}
 else assert.equal(ready.supplyRequests.active.chata,undefined);
 run(s);assert.equal(requestMessages(readEconomy(s)).length,1,'no duplicate message');
});
test('both search outcomes are possible and determined by the settled operation, with no free rerolls',()=>{
 const broker=brokerById('chata'),outcomes=new Set();for(let n=0;n<40;n++){
  const w=readEconomy(setup(n)),q=requestQuote(w,broker,'weapon','beretta-81');assert.ok(q.ok);const booked=placeBrokerRequest(w,broker,'weapon','beretta-81',q).record.supplyRequests;
  const state=settleBrokerRequests(booked,n+1);outcomes.add(state.messages[0].found);assert.deepEqual(settleBrokerRequests(booked,n+1),state);
 }
 assert.deepEqual(outcomes,new Set([true,false]));
});
test('physical Nexo magazine stock changes by operation and cannot be purchased from the warehouse',()=>{
 const s=setup();assert.equal(changeMagazines(s,'buy','kyonshang',10).reason,'market-only');
 const stock=n=>nexoOffers(readEconomy(setup(n))).filter(o=>o.kind==='magazine').reduce((total,o)=>total+o.left,0);
 const counts=Array.from({length:20},(_,n)=>stock(n));assert.ok(counts.includes(0));assert.ok(counts.some(n=>n>0));
 const n=counts.findIndex(n=>n>0),shop=setup(n),o=nexoOffers(readEconomy(shop)).find(o=>o.kind==='magazine'),before=readEconomy(shop);assert.ok(tradeWithNexo(shop,'buy',o.id,o.price).accepted);assert.equal(readEconomy(shop).magazines[o.model],(before.magazines[o.model]??0)+1);assert.equal(nexoOffers(readEconomy(shop)).find(x=>x.id===o.id)?.left??0,o.left-1);
});
test('a successful remote request is reserved as one transaction and can only be collected once',()=>{
 let s,q;for(let n=0;n<40;n++){s=setup(n);q=quoteSupplyRequest(s,'nexo','magazine','kyonshang',2);if(!q.ok)continue;const w=readEconomy(s),b={id:'nexo',markup:1.3,condition:[45,85]},p=placeBrokerRequest(w,b,'magazine','kyonshang',q);if(p.accepted&&p.record.supplyRequests.active.nexo.found)break;}
 assert.ok(q.ok);assert.ok(orderSupply(s,'nexo','magazine','kyonshang',q).accepted);run(s);const ready=readEconomy(s),o=requestedOffer(ready,'nexo');assert.ok(o);assert.equal(o.quantity,2);assert.equal(o.price,q.price);assert.ok(tradeWithNexo(s,'buy',o.id,o.price).accepted);assert.equal(readEconomy(s).magazines['kyonshang'],(ready.magazines['kyonshang']??0)+2);assert.equal(tradeWithNexo(s,'buy',o.id,o.price).reason,'sold-out');
});
test('one paid operation releases a booked specialist and produces the pending BBS reply atomically',async()=>{
 const {quoteTemporaryHire,signTemporaryHire,beginEconomyRunWithStock}=await import('../src/economy.js');const {SIDE_JOBS}=await import('../src/mercenarySideJobs.js');const s=setup();const order=quoteSupplyRequest(s,'chata','magazine','beretta-81',2);assert.ok(orderSupply(s,'chata','magazine','beretta-81',order).accepted);
 const job=SIDE_JOBS.find(j=>j.id==='rook-warehouse'),hire=quoteTemporaryHire(s,'marea',job.id);assert.ok(signTemporaryHire(s,'marea',job.id,hire).accepted);const before=readEconomy(s),run=beginEconomyRunWithStock(s,{},before.issued,undefined,0,undefined,job,undefined,{companyRevision:before.companyCheckpoint.roster.revision,selectedIds:['Vega','merc-marea']});assert.ok(run.accepted);
 assert.ok(settleEconomyRun(s,run.id,{success:false,funding:'salvage',operation:'Almacén',personnelCasualties:[]},null,job,[{name:'Vega',serviceId:'Vega'},{name:'Echo',serviceId:'merc-marea'}]).accepted);const w=readEconomy(s);assert.equal(w.temporaryHire,undefined);assert.equal(w.personnelDeployment,undefined);assert.equal(requestMessages(w).length,1);assert.deepEqual(w.companyCheckpoint.roster.deployed.map(m=>m.serviceId),['Vega','Echo']);
});
