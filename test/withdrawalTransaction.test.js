import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {CAREER_KEY,readCareer,writeCareer} from '../src/career.js';
import {ROSTER_KEY,readRoster} from '../src/operativeRoster.js';
import {WITHDRAWAL_PENDING_KEY,prepareWithdrawalTransaction,recoverWithdrawalTransaction,hasPendingWithdrawal} from '../src/withdrawalTransaction.js';
function memory(){
 const map=new Map();let blocked=null;
 return {getItem:k=>map.get(k)??null,setItem(k,v){if(blocked===k)throw Error('quota');map.set(k,v);},removeItem(k){if(blocked===k)throw Error('blocked');map.delete(k);},block:k=>blocked=k};
}
function fixture(){
 const storage=memory(),sim=makeSim(MAP,{mode:'turns'});
 sim.state.agents[0].hp=0;sim.state.agents[0].downed=true;sim.abortMission();
 writeCareer(storage,{Vega:{xp:900,missions:50}});
 return {storage,state:sim.state};
}
test('write-ahead intent records a withdrawal exactly once across reload and retry',()=>{
 const {storage,state}=fixture();
 assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0).ok);
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0).reason,'pending');
 assert.equal(readCareer(storage).Vega.missions,50);assert.equal(readRoster(storage).revision,0);
 assert.ok(recoverWithdrawalTransaction(storage).recovered);
 assert.equal(readCareer(storage).Vega.missions,51);assert.equal(readCareer(storage).Vega.xp,910);
 assert.equal(readRoster(storage).active[0].serviceId,'op-vega-2');
 assert.equal(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
 assert.deepEqual(recoverWithdrawalTransaction(storage),{ok:true,recovered:false});
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0).reason,'stale-revision');
});
test('recovery resumes after each interrupted write without duplicate career gains',()=>{
 for(const key of [CAREER_KEY,ROSTER_KEY,WITHDRAWAL_PENDING_KEY]){
  const {storage,state}=fixture();assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0).ok);
  storage.block(key);assert.equal(recoverWithdrawalTransaction(storage).reason,'storage');
  assert.notEqual(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
  storage.block(null);assert.ok(recoverWithdrawalTransaction(storage).ok);
  assert.equal(readCareer(storage).Vega.missions,51);assert.equal(readCareer(storage).Echo.missions,1);
  assert.equal(readRoster(storage).fallen.length,1);assert.equal(readRoster(storage).revision,1);
 }
});
test('failed intent write, malformed intent or unrelated career update cannot silently archive a veteran',()=>{
 const {storage,state}=fixture();storage.block(WITHDRAWAL_PENDING_KEY);
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0).reason,'storage');
 assert.equal(readRoster(storage).revision,0);assert.equal(readCareer(storage).Vega.missions,50);
 storage.block(null);assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0).ok);
 writeCareer(storage,{Vega:{xp:999,missions:51}});
 assert.equal(recoverWithdrawalTransaction(storage).reason,'conflict');assert.equal(readCareer(storage).Vega.xp,999);assert.equal(readRoster(storage).revision,0);
 storage.setItem(WITHDRAWAL_PENDING_KEY,'{broken');assert.equal(recoverWithdrawalTransaction(storage).reason,'invalid-intent');
 assert.equal(storage.getItem(WITHDRAWAL_PENDING_KEY),'{broken');
});
test('no casualty or ordinary defeat never creates a pending loss transaction',()=>{
 const {storage,state}=fixture();state.agents[0].hp=100;
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0).reason,'invalid-withdrawal');
 state.agents[0].hp=0;state.aborted=false;
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0).reason,'invalid-withdrawal');
 assert.equal(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
});

test('pending guard fails closed on malformed or unreadable storage',()=>{
 const {storage,state}=fixture();assert.equal(hasPendingWithdrawal(storage),false);
 assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0).ok);assert.equal(hasPendingWithdrawal(storage),true);
 assert.ok(recoverWithdrawalTransaction(storage).ok);assert.equal(hasPendingWithdrawal(storage),false);
 storage.setItem(WITHDRAWAL_PENDING_KEY,'{broken');assert.equal(hasPendingWithdrawal(storage),true);
 assert.equal(hasPendingWithdrawal(null),true);assert.equal(hasPendingWithdrawal({getItem(){throw Error('blocked');}}),true);
});
