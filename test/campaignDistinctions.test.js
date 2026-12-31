import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,chooseCampaignHandoff,campaignFollowup,recordCampaignFollowup,campaignDistinctions,campaignEvidenceLabel,readCampaign,writeCampaign} from '../src/campaign.js';
const complete=(recipient,{retry=false,partial=false}={})=>{
 let r=null;
 for(let i=0;i<CAMPAIGN_STAGES.length;i++){
  const scenario=CAMPAIGN_STAGES[i].scenario;
  if(retry&&i===1)r=recordCampaignOutcome(r,i,scenario,{success:false}).record;
  r=recordCampaignOutcome(r,i,scenario,{success:true,intelAvailable:true,intelSecured:!partial||i!==1}).record;
 }
 return chooseCampaignHandoff(r,recipient).record;
};
const ids=r=>campaignDistinctions(r).map(x=>x.id);
test('campaign awards are earned only on completion of the chosen follow-up',()=>{
 for(const id of ['cipher','iris']){
  let r=complete(id),route=campaignFollowup(r);
  assert.deepEqual(ids(r),[]);
  r=recordCampaignFollowup(r,id,route.scenario,{success:true,score:400}).record;
  assert.deepEqual(ids(r),['ledger-closed','ledger-'+id,'ledger-complete-evidence','ledger-first-attempt']);
  assert.match(campaignEvidenceLabel(r),/Distinciones: Expediente cerrado/);
  let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCampaign(storage,r));
  assert.deepEqual(ids(readCampaign(storage)),ids(r));
  assert.equal(recordCampaignFollowup(r,id,route.scenario,{success:true}).accepted,false);
 }
});
test('failed attempts and missing evidence never earn perfection awards',()=>{
 let r=complete('iris',{retry:true,partial:true});
 r=recordCampaignFollowup(r,'iris','consulate-v1',{success:false}).record;
 assert.deepEqual(ids(r),[]);
 r=recordCampaignFollowup(r,'iris','consulate-v1',{success:true}).record;
 assert.deepEqual(ids(r),['ledger-closed','ledger-iris']);
 let legacy=complete('cipher');delete legacy[1].evidence;
 legacy=recordCampaignFollowup(legacy,'cipher','hotel-v1',{success:true}).record;
 assert.ok(!ids(legacy).includes('ledger-complete-evidence'));
 assert.deepEqual(ids(null),[]);
});
