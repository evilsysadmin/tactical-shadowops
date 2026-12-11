import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,acceptSideJobAdvance,cancelSideJobAdvance,buyWeaponLicense} from '../src/economy.js';
import {advanceQuote} from '../src/mercenaryAdvances.js';
const key='tactical-shadowops:economy:v1';
const job={id:'rook-warehouse',scenario:'warehouse-v1'};
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
const deploy=(s,j=job)=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,j);
const finish=(s,id,success=true)=>settleEconomyRun(s,id,{success,funding:'salvage'},null,job);
function qualified(){const s=storage();s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:460,issued:4,settled:4,mercenary:{reputation:12,clients:{Rook:{attempts:4,completed:4,recent:[]}}}}));return s;}
const grant=s=>acceptSideJobAdvance(s,job.id,readEconomy(s).issued);
test('advance requires trust earned with the client and no stale or duplicate grant',()=>{
 const s=storage();assert.equal(grant(s).accepted,false);
 const q=qualified(),before=readEconomy(q);
 assert.deepEqual(advanceQuote(before,job.id),{id:job.id,amount:22,fee:90});
 assert.equal(acceptSideJobAdvance(q,job.id,before.issued-1).accepted,false);
 assert.equal(grant(q).accepted,true);assert.equal(grant(q).accepted,false);
 assert.equal(readEconomy(q).balance,before.balance+22);
 assert.equal(beginEconomyRun(q),null);
 assert.equal(deploy(q,{id:'rook-docks',scenario:'docks-v1'}).accepted,false);
});
test('grant survives reload and equipment purchase; successful contract never pays twice',()=>{
 const s=qualified(),before=readEconomy(s);
 assert.equal(grant(s).accepted,true);
 const purchase=buyWeaponLicense(s,'glock17');
 assert.equal(purchase.accepted,true);
 assert.equal(readEconomy(s).mercenaryFinance.advance.amount,22);
 const funded=readEconomy(s).balance,run=deploy(s);assert.equal(run.accepted,true);
 assert.equal(readEconomy(s).mercenaryFinance.advance.run,run.id);
 assert.equal(beginEconomyRun(s),null);
 assert.equal(cancelSideJobAdvance(s).accepted,false);
 const paid=finish(s,run.id);assert.equal(paid.payment.total,68);
 assert.equal(paid.payment.items.reduce((sum,item)=>sum+item.credits,0),68);
 assert.equal(readEconomy(s).balance,funded+68);
 assert.equal(finish(s,run.id).accepted,false);
 assert.equal(readEconomy(s).mercenaryFinance.debt,0);
});
test('cancellation returns unspent credits and records any shortfall',()=>{
 const s=qualified(),before=readEconomy(s);assert.equal(grant(s).accepted,true);
 assert.equal(cancelSideJobAdvance(s).accepted,true);
 assert.equal(readEconomy(s).balance,before.balance);
 assert.equal(grant(s).accepted,true);
 const raw=JSON.parse(s.getItem(key));raw.balance=5;s.setItem(key,JSON.stringify(raw));
 assert.equal(cancelSideJobAdvance(s).accepted,true);
 assert.equal(readEconomy(s).balance,0);
 assert.equal(readEconomy(s).mercenaryFinance.debt,17);
 assert.equal(grant(s).accepted,false);
});
test('failed funded mission creates debt, later paid work amortizes it without blocking free work',()=>{
 const s=qualified();assert.equal(grant(s).accepted,true);
 const run=deploy(s);assert.equal(finish(s,run.id,false).payment.total,0);
 assert.equal(readEconomy(s).mercenaryFinance.debt,22);
 assert.equal(grant(s).accepted,false);
 const free=beginEconomyRun(s);assert.ok(free);
 assert.equal(settleEconomyRun(s,free,{success:true,funding:'salvage'}).payment.total,0);
 assert.equal(readEconomy(s).mercenaryFinance.debt,22);
 const nextJob={id:'rook-docks',scenario:'docks-v1'};
 const next=deploy(s,nextJob);assert.equal(settleEconomyRun(s,next.id,{success:true,funding:'salvage'},null,nextJob).payment.total,208);
 assert.equal(readEconomy(s).mercenaryFinance.debt,0);
 assert.equal(grant(s).accepted,false);
});
test('failed writes cannot create advance credits or cancel the obligation',()=>{
 const s=qualified(),before=readEconomy(s),blocked={getItem:s.getItem,setItem(){throw Error('quota')}};
 assert.equal(acceptSideJobAdvance(blocked,job.id,before.issued).accepted,false);
 assert.deepEqual(readEconomy(s),before);
 assert.equal(grant(s).accepted,true);
 assert.equal(cancelSideJobAdvance(blocked).accepted,false);
 assert.equal(readEconomy(s).mercenaryFinance.advance.amount,22);
});
