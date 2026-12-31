import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,campaignEvidenceSummary,campaignEvidenceLabel,readCampaign,writeCampaign,sanitizeCampaign,nextCampaignStage} from '../src/campaign.js';
const finish=(record,i,report)=>recordCampaignOutcome(record,i,CAMPAIGN_STAGES[i].scenario,report).record;
test('Black Ledger evidence only counts successful current stages and never gates progress',()=>{
 let r=finish(null,0,{success:false,intelAvailable:true,intelSecured:true});
 assert.equal(campaignEvidenceLabel(r),'');
 r=finish(r,0,{success:true,intelAvailable:true,intelSecured:false});
 assert.equal(nextCampaignStage(r),1);
 r=finish(r,0,{success:true,intelAvailable:true,intelSecured:true});
 assert.equal(r[0].evidence,'missed');
 r=finish(r,1,{success:true,intelAvailable:false,intelSecured:false});
 r=finish(r,2,{success:true,intelAvailable:true,intelSecured:true});
 for(let i=3;i<CAMPAIGN_STAGES.length;i++)r=finish(r,i,{success:true,intelAvailable:false,intelSecured:false});
 assert.deepEqual(campaignEvidenceSummary(r),{secured:1,missed:1,unknown:0,available:2,complete:true});
 assert.match(campaignEvidenceLabel(r),/Expediente parcial/);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};
 assert.ok(writeCampaign(storage,r));assert.deepEqual(readCampaign(storage),r);
});
test('complete documented evidence earns intact ending; legacy unknowns do not invent evidence',()=>{
 let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=finish(r,i,{success:true,intelAvailable:true,intelSecured:true});
 assert.match(campaignEvidenceLabel(r),/Expediente íntegro/);
 const legacy=structuredClone(r);delete legacy[1].evidence;
 assert.equal(campaignEvidenceSummary(legacy).unknown,1);
 assert.doesNotMatch(campaignEvidenceLabel(legacy),/Expediente íntegro|Expediente parcial/);
 const corrupt=sanitizeCampaign([{attempts:1,completed:false,evidence:'secured'},...r.slice(1)]);
 assert.equal(campaignEvidenceSummary(corrupt).secured,0);
 assert.equal(sanitizeCampaign([{attempts:1,completed:true,evidence:'invented'}])[0].evidence,undefined);
});

test('evidence, wounds and supplies coexist in the same successful stage and survive reload',()=>{
 const agents=[{name:'Vega',hp:60,maxHp:100,loadout:{medkits:1,slots:{primary:{magazine:4,reserve:6}}}}];
 const r=recordCampaignOutcome(null,0,'lab-v1',{success:true,score:100,intelAvailable:true,intelSecured:true},agents).record;
 assert.equal(r[0].evidence,'secured');
 assert.deepEqual(r[0].wounds,{Vega:40});
 assert.deepEqual(r[0].supplies,{Vega:{rounds:10,medkits:1}});
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};
 assert.ok(writeCampaign(storage,r));assert.deepEqual(readCampaign(storage),r);
});
