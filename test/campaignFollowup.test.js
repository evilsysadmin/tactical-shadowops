import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,chooseCampaignHandoff,campaignFollowup,resolveCampaignFollowup,recordCampaignFollowup,readCampaign,writeCampaign} from '../src/campaign.js';
import {SCENARIOS} from '../src/scenarios.js';
const complete=recipient=>{let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=recordCampaignOutcome(r,i,CAMPAIGN_STAGES[i].scenario,{success:true,intelAvailable:true,intelSecured:true}).record;return recipient?chooseCampaignHandoff(r,recipient).record:r;};
test('chosen evidence recipient unlocks exactly one authored follow-up and isolates ordinary operations',()=>{
 assert.equal(campaignFollowup(complete(null)),null);
 for(const [id,scenario,other] of [['cipher','hotel-v1','consulate-v1'],['iris','consulate-v1','hotel-v1']]){
  const r=complete(id),route=campaignFollowup(r);
  assert.equal(route.scenario,scenario);assert.ok(SCENARIOS.some(s=>s.id===scenario));
  assert.equal(resolveCampaignFollowup(r,null,scenario),null);
  assert.equal(resolveCampaignFollowup(r,id,other),null);
  assert.equal(resolveCampaignFollowup(r,id,scenario),id);
  assert.equal(recordCampaignFollowup(r,id,other,{success:true}).accepted,false);
  const failed=recordCampaignFollowup(r,id,scenario,{success:false}).record;
  assert.equal(campaignFollowup(failed).attempts,1);
  const won=recordCampaignFollowup(failed,id,scenario,{success:true,score:700}).record;
  assert.equal(campaignFollowup(won).completed,true);assert.equal(campaignFollowup(won).score,700);
  assert.equal(resolveCampaignFollowup(won,id,scenario),null);
  assert.equal(recordCampaignFollowup(won,id,scenario,{success:true,score:999}).accepted,false);
  let raw;const storage={getItem:()=>raw,setItem:(_k,v)=>raw=v};assert.ok(writeCampaign(storage,won));assert.deepEqual(readCampaign(storage),won);
 }
});

test('missing or malformed follow-up recipient never records ordinary mission outcomes',()=>{
 for(const [id,scenario] of [['cipher','hotel-v1'],['iris','consulate-v1']]){
  const r=complete(id);
  for(const recipient of [null,undefined,'','__proto__',false,0,{},id==='cipher'?'iris':'cipher'])for(const success of [true,false]){
   const outcome=recordCampaignFollowup(r,recipient,scenario,{success,score:999});
   assert.equal(outcome.accepted,false);assert.deepEqual(outcome.record,r);
  }
  assert.equal(campaignFollowup(r).attempts,0);
  const won=recordCampaignFollowup(r,id,scenario,{success:true,score:700}).record;
  const ordinary=recordCampaignFollowup(won,null,scenario,{success:true,score:999});
  assert.equal(ordinary.accepted,false);assert.deepEqual(ordinary.record,won);
 }
});
