import test from 'node:test';
import assert from 'node:assert/strict';
import {newCampaign,acceptContract,settleContract} from '../src/mercenaryCampaign.js';
import {CAMPAIGN_KEY,loadCampaign,saveCampaign,validateCampaign} from '../src/mercenaryCampaignStorage.js';
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
test('missing company save starts poor without touching operative career',()=>{
 const s=memory();s.setItem('tactical-shadowops:career:v1','existing');
 assert.deepEqual(loadCampaign(s),newCampaign());
 assert.equal(s.getItem(CAMPAIGN_KEY),null);
 saveCampaign(newCampaign(),s);
 assert.equal(s.getItem('tactical-shadowops:career:v1'),'existing');
});
test('active contract and completed chapter survive reload without replay payout',()=>{
 const s=memory();saveCampaign(acceptContract(newCampaign(),'ledger-01'),s);
 const active=loadCampaign(s);assert.deepEqual(active.active,{contractId:'ledger-01',runId:1});
 saveCampaign(settleContract(active,{runId:1,extracted:true,objectiveComplete:true}),s);
 const settled=loadCampaign(s);assert.equal(settled.credits,320);
 assert.deepEqual(settled.completedMain,['ledger-01']);
 assert.throws(()=>settleContract(settled,{runId:1,extracted:true,objectiveComplete:true}));
});
test('invalid chronology, money, reputation and active runs are rejected',()=>{
 for(const patch of [{credits:-1},{reputation:101},{nextRun:0},{completedMain:['ledger-02']},
 {completedMain:['ledger-01']},{nextRun:2,active:{contractId:'ledger-03',runId:1}},
 {nextRun:3,active:{contractId:'ledger-01',runId:1}},{active:undefined}]){
  assert.throws(()=>validateCampaign({...newCampaign(),...patch}));
 }
});
test('corrupt and newer records cannot be silently replaced',()=>{
 for(const bad of ['{broken',JSON.stringify({...newCampaign(),version:2})]){
  const s=memory();s.setItem(CAMPAIGN_KEY,bad);
  assert.throws(()=>loadCampaign(s));assert.throws(()=>saveCampaign(newCampaign(),s));
  assert.equal(s.getItem(CAMPAIGN_KEY),bad);
 }
});
test('failed writes propagate rather than pretending progress was saved',()=>{
 const s=memory();saveCampaign(newCampaign(),s);
 const blocked={getItem:s.getItem,setItem:()=>{throw new Error('quota')}};
 assert.throws(()=>saveCampaign(acceptContract(newCampaign(),'ledger-01'),blocked),/quota/);
 assert.equal(loadCampaign(s).active,null);
});
