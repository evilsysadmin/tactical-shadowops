import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {ECONOMY_KEY,beginEconomyRun,readEconomy} from '../src/economy.js';
import {CONTRACT_RECORD_KEY,missionContract,readContractRecord} from '../src/contracts.js';
import {CAMPAIGN_KEY,readCampaign,nextCampaignStage} from '../src/campaign.js';
import {planWithdrawalAccounting} from '../src/withdrawalAccounting.js';
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
function fixture(){
 const storage=memory(),runId=beginEconomyRun(storage),game=makeSim(MAP,{mode:'turns'});
 game.state.agents[0].hp=0;game.abortMission();
 const sim={state:game.state,scenario:'lab-v1',operation:{code:0}};
 return {storage,runId,sim};
}
function applyForTest(storage,changes){for(const c of changes){assert.equal(storage.getItem(c.key),c.before);storage.setItem(c.key,c.after);}}
test('withdrawal accounting plans zero payout and exactly one failed contract and campaign attempt without writing',()=>{
 const {storage,runId,sim}=fixture(),balance=readEconomy(storage).balance,contract=missionContract(sim);
 const plan=planWithdrawalAccounting(storage,sim,{runId,stage:0});
 assert.ok(plan.ok);assert.equal(plan.payment,0);assert.equal(plan.campaignAccepted,true);
 assert.deepEqual(plan.changes.map(c=>c.key),[ECONOMY_KEY,CONTRACT_RECORD_KEY,CAMPAIGN_KEY]);
 assert.equal(readEconomy(storage).settled,0);assert.equal(storage.getItem(CONTRACT_RECORD_KEY),null);assert.equal(storage.getItem(CAMPAIGN_KEY),null);
 assert.deepEqual(planWithdrawalAccounting(storage,sim,{runId,stage:0}),plan);
 applyForTest(storage,plan.changes);
 assert.equal(readEconomy(storage).settled,runId);assert.equal(readEconomy(storage).balance,balance);
 assert.equal(readContractRecord(storage)[contract.id].attempts,1);assert.equal(readContractRecord(storage)[contract.id].fulfilled,0);
 assert.equal(readCampaign(storage)[0].attempts,1);assert.equal(nextCampaignStage(readCampaign(storage)),0);
 assert.equal(planWithdrawalAccounting(storage,sim,{runId,stage:0}).reason,'unsettled-run-required');
});
test('ordinary operations and non-current campaign stages do not mutate campaign history',()=>{
 const {storage,runId,sim}=fixture();
 for(const opts of [{runId},{runId,stage:1}]){
  const plan=planWithdrawalAccounting(storage,sim,opts);
  assert.ok(plan.ok);assert.equal(plan.campaignAccepted,false);
  assert.deepEqual(plan.changes.map(c=>c.key),[ECONOMY_KEY,CONTRACT_RECORD_KEY]);
 }
 assert.equal(storage.getItem(CAMPAIGN_KEY),null);
});
test('stale runs and invalid records cannot produce partial accounting writes',()=>{
 const {storage,runId,sim}=fixture(),before=storage.getItem(ECONOMY_KEY);
 assert.equal(planWithdrawalAccounting(storage,sim,{runId:runId+1}).reason,'unsettled-run-required');
 assert.equal(planWithdrawalAccounting(storage,sim,{runId,stage:0,followup:'cipher'}).reason,'invalid-withdrawal');
 sim.state.aborted=false;assert.equal(planWithdrawalAccounting(storage,sim,{runId}).ok,false);sim.state.aborted=true;
 storage.setItem(CONTRACT_RECORD_KEY,JSON.stringify({version:2,record:{}}));
 assert.equal(planWithdrawalAccounting(storage,sim,{runId}).reason,'invalid-storage');
 assert.equal(storage.getItem(ECONOMY_KEY),before);assert.equal(storage.getItem(CAMPAIGN_KEY),null);
});
