import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {CAREER_KEY,readCareer} from '../src/career.js';
import {ROSTER_KEY,readRoster} from '../src/operativeRoster.js';
import {ECONOMY_KEY,beginEconomyRun,readEconomy} from '../src/economy.js';
import {CONTRACT_RECORD_KEY,readContractRecord} from '../src/contracts.js';
import {CAMPAIGN_KEY,readCampaign} from '../src/campaign.js';
import {DEPLOYMENT_KEY} from '../src/deploymentLoadout.js';
import {WITHDRAWAL_PENDING_KEY,prepareWithdrawalTransaction,recoverWithdrawalTransaction} from '../src/withdrawalTransaction.js';
const SAVE='tactical-shadowops.mission.v1';
function fixture(){
 const map=new Map();let blocked=null;
 const storage={getItem:k=>map.get(k)??null,setItem(k,v){if(blocked===k)throw Error('quota');map.set(k,v);},removeItem(k){if(blocked===k)throw Error('blocked');map.delete(k);},block:k=>blocked=k};
 const runId=beginEconomyRun(storage),sim=makeSim(MAP,{mode:'turns'});
 const context={runId,scenario:'lab-v1',code:0,stage:0,followup:null};
 storage.setItem(SAVE,JSON.stringify({economyRun:runId,scenario:context.scenario,campaignStage:0,sim:sim.snapshot()}));
 sim.state.agents[0].hp=0;sim.state.agents[0].downed=true;sim.abortMission();
 return {storage,state:sim.state,context};
}
test('complete withdrawal settles all ledgers and removes only its active save after any interrupted write',()=>{
 for(const key of [CAREER_KEY,ECONOMY_KEY,CONTRACT_RECORD_KEY,CAMPAIGN_KEY,ROSTER_KEY,SAVE,WITHDRAWAL_PENDING_KEY]){
  const {storage,state,context}=fixture(),balance=readEconomy(storage).balance;
  assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0,context).ok);
  storage.block(key);assert.equal(recoverWithdrawalTransaction(storage).reason,'storage');
  assert.notEqual(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
  storage.block(null);assert.ok(recoverWithdrawalTransaction(storage).ok);
  assert.equal(readCareer(storage).Vega.missions,1);assert.equal(readCareer(storage).Echo.missions,1);
  assert.equal(readEconomy(storage).settled,context.runId);assert.equal(readEconomy(storage).balance,balance);
  assert.equal(Object.values(readContractRecord(storage)).reduce((n,r)=>n+r.attempts,0),1);
  assert.equal(readCampaign(storage)[0].attempts,1);assert.equal(readCampaign(storage)[0].completed,false);
  assert.equal(readRoster(storage).fallen.length,1);assert.equal(storage.getItem(SAVE),null);
  assert.deepEqual(recoverWithdrawalTransaction(storage),{ok:true,recovered:false});
 }
});
test('a replaced active save or changed deployment input prevents any replay writes',()=>{
 for(const key of [SAVE,DEPLOYMENT_KEY,ECONOMY_KEY]){
  const {storage,state,context}=fixture();assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0,context).ok);
  storage.setItem(key,'changed elsewhere');
  assert.equal(recoverWithdrawalTransaction(storage).reason,'conflict');
  assert.equal(storage.getItem(CAREER_KEY),null);assert.equal(readRoster(storage).revision,0);assert.notEqual(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
 }
});
test('wrong run, mismatched save and future intents are not committed',()=>{
 const {storage,state,context}=fixture();
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0,{...context,runId:context.runId+1}).reason,'invalid-withdrawal');
 assert.equal(prepareWithdrawalTransaction(storage,state,'Helix',0,{...context,scenario:'other'}).reason,'invalid-withdrawal');
 assert.equal(storage.getItem(WITHDRAWAL_PENDING_KEY),null);
 assert.ok(prepareWithdrawalTransaction(storage,state,'Helix',0,context).ok);
 const intent=JSON.parse(storage.getItem(WITHDRAWAL_PENDING_KEY));intent.version=99;
 storage.setItem(WITHDRAWAL_PENDING_KEY,JSON.stringify(intent));assert.equal(recoverWithdrawalTransaction(storage).reason,'invalid-intent');
});
