import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,campaignHandoff,chooseCampaignHandoff,readCampaign,writeCampaign,sanitizeCampaign} from '../src/campaign.js';
const finish=(record,i,secured)=>recordCampaignOutcome(record,i,CAMPAIGN_STAGES[i].scenario,{success:true,score:100,intelAvailable:true,intelSecured:secured}).record;
test('evidence handoff is only available after campaign completion with actual recovered evidence',()=>{
 let r=finish(null,0,true);
 assert.equal(campaignHandoff(r),null);
 assert.equal(chooseCampaignHandoff(r,'cipher').accepted,false);
 for(let i=1;i<CAMPAIGN_STAGES.length;i++)r=finish(r,i,false);
 assert.deepEqual(campaignHandoff(r),{recipient:null,label:null});
 assert.equal(chooseCampaignHandoff(r,'__proto__').accepted,false);
 const cipher=chooseCampaignHandoff(r,'cipher');
 assert.equal(cipher.accepted,true);
 assert.equal(campaignHandoff(r).recipient,null);
 assert.equal(campaignHandoff(cipher.record).label,'Cipher · Investigación reservada');
 assert.equal(chooseCampaignHandoff(cipher.record,'iris').accepted,false);
 const iris=chooseCampaignHandoff(r,'iris');
 assert.equal(campaignHandoff(iris.record).label,'Iris · Vía diplomática');
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};
 assert.ok(writeCampaign(storage,iris.record));assert.deepEqual(readCampaign(storage),iris.record);
 assert.equal(campaignHandoff(readCampaign(storage)).recipient,'iris');
});
test('missing evidence, corrupt and premature recipients cannot manufacture a handoff',()=>{
 let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=finish(r,i,false);
 r.at(-1).recipient='cipher';assert.equal(campaignHandoff(r),null);
 r[0].evidence='secured';r.at(-1).recipient='unknown';assert.equal(campaignHandoff(r).recipient,null);
 r[1].completed=false;r.at(-1).recipient='iris';
 assert.equal(campaignHandoff(sanitizeCampaign(r)),null);
});
