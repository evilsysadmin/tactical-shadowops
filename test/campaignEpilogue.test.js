import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,chooseCampaignHandoff,campaignFollowup,recordCampaignFollowup,campaignEpilogue,campaignEvidenceLabel,readCampaign,writeCampaign} from '../src/campaign.js';
const complete=(recipient,evidence=[true,true,true])=>{
 let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=recordCampaignOutcome(r,i,CAMPAIGN_STAGES[i].scenario,{success:true,intelAvailable:true,intelSecured:evidence[i]??true}).record;
 return chooseCampaignHandoff(r,recipient).record;
};
test('distinct endings appear only after a successful assigned follow-up',()=>{
 for(const id of ['cipher','iris']){
  let r=complete(id),route=campaignFollowup(r);
  assert.equal(campaignEpilogue(r),'');
  r=recordCampaignFollowup(r,id,route.scenario,{success:false}).record;
  assert.equal(campaignEpilogue(r),'');
  r=recordCampaignFollowup(r,id,route.scenario,{success:true,score:400}).record;
  const ending=campaignEpilogue(r);
  assert.match(ending,id==='cipher'?/Cipher.*archivos reservados/:/Iris.*canal diplomático/);
  assert.match(ending,/íntegramente/);
  assert.ok(campaignEvidenceLabel(r).includes(ending));
  let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCampaign(storage,r));
  assert.equal(campaignEpilogue(readCampaign(storage)),ending);
 }
});
test('partial and legacy unknown evidence produces an explicitly qualified ending',()=>{
 let r=complete('iris',[true,false,true]);
 r=recordCampaignFollowup(r,'iris','consulate-v1',{success:true}).record;
 assert.match(campaignEpilogue(r),/lagunas/);
 delete r[1].evidence;
 assert.match(campaignEpilogue(r),/no consta/);
 assert.doesNotMatch(campaignEpilogue(r),/íntegramente/);
 assert.equal(campaignEpilogue(null),'');
});
