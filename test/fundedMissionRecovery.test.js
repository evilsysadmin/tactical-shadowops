import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,settleEconomyRun,acceptSideJobAdvance,fundedMissionRecoveryStatus,recoverLostFundedMission,ACTIVE_MISSION_KEY} from '../src/economy.js';
const key='tactical-shadowops:economy:v1';
const job={id:'rook-warehouse',scenario:'warehouse-v1'};
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
const deploy=s=>beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
const complete=(s,id)=>settleEconomyRun(s,id,{success:true,funding:'salvage'},null,job);
function qualified(){const s=storage();s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:460,issued:4,settled:4,mercenary:{reputation:12,clients:{Rook:{attempts:4,completed:4,recent:[]}}}}));return s;}
function funded(){const s=qualified();assert.equal(acceptSideJobAdvance(s,job.id,readEconomy(s).issued).accepted,true);const run=deploy(s);assert.equal(run.accepted,true);return {s,id:run.id};}
test('missing snapshot permits explicit failure settlement once, with debt and reputation loss',()=>{
 const {s,id}=funded(),before=readEconomy(s);
 assert.deepEqual(fundedMissionRecoveryStatus(s),{available:true,run:id,id:job.id,amount:22});
 assert.equal(recoverLostFundedMission(s,id-1).accepted,false);
 const result=recoverLostFundedMission(s,id);
 assert.equal(result.accepted,true);
 assert.equal(result.payment.total,0);
 const after=readEconomy(s);
 assert.equal(after.balance,before.balance);
 assert.equal(after.settled,id);
 assert.equal(after.mercenary.reputation,before.mercenary.reputation-2);
 assert.equal(after.mercenaryFinance.debt,22);
 assert.equal(after.mercenaryFinance.advance,undefined);
 assert.equal(recoverLostFundedMission(s,id).accepted,false);
 assert.ok(beginEconomyRun(s));
});
test('existing, malformed or unreadable snapshot is never destroyed or treated as missing',()=>{
 const {s,id}=funded();
 for(const snapshot of [JSON.stringify({economyRun:id,scenario:job.scenario}),'{bad','']){
  s.setItem(ACTIVE_MISSION_KEY,snapshot);
  assert.equal(fundedMissionRecoveryStatus(s).available,false);
  assert.equal(recoverLostFundedMission(s,id).accepted,false);
  assert.equal(s.getItem(ACTIVE_MISSION_KEY),snapshot);
 }
 const unreadable={...s,getItem(k){if(k===ACTIVE_MISSION_KEY)throw Error('blocked');return s.getItem(k);}};
 assert.equal(recoverLostFundedMission(unreadable,id).accepted,false);
});
test('storage failure leaves original funded run untouched and recoverable',()=>{
 const {s,id}=funded(),before=readEconomy(s);
 const blocked={...s,setItem(){throw Error('quota');}};
 assert.equal(recoverLostFundedMission(blocked,id).accepted,false);
 assert.deepEqual(readEconomy(s),before);
 assert.equal(recoverLostFundedMission(s,id).accepted,true);
});
test('ordinary runs and pending grants cannot be closed through lost-run recovery',()=>{
 const s=storage(),run=deploy(s);
 assert.equal(recoverLostFundedMission(s,run.id).accepted,false);
 assert.equal(complete(s,run.id).accepted,true);
 const q=qualified();assert.equal(acceptSideJobAdvance(q,job.id,readEconomy(q).issued).accepted,true);
 assert.equal(fundedMissionRecoveryStatus(q).available,false);
});
