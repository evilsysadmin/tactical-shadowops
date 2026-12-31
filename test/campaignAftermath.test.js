import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_STAGES,recordCampaignOutcome,chooseCampaignHandoff,campaignFollowup,recordCampaignFollowup} from '../src/campaign.js';
import {campaignAftermath,campaignTrustRecipient} from '../src/campaignAftermath.js';
import {campaignCasebook} from '../src/campaignCasebook.js';
const complete=(recipient,evidence=[true,true,true])=>{
 let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=recordCampaignOutcome(r,i,CAMPAIGN_STAGES[i].scenario,{success:true,intelAvailable:true,intelSecured:evidence[i]??true}).record;
 r=chooseCampaignHandoff(r,recipient).record;
 const route=campaignFollowup(r);
 return recordCampaignFollowup(r,recipient,route.scenario,{success:true,score:500}).record;
};
test('aftermath is a projection that only exists once the assigned follow-up is completed',()=>{
 let r=null;for(let i=0;i<CAMPAIGN_STAGES.length;i++)r=recordCampaignOutcome(r,i,CAMPAIGN_STAGES[i].scenario,{success:true,intelAvailable:true,intelSecured:true}).record;
 r=chooseCampaignHandoff(r,'cipher').record;
 assert.equal(campaignAftermath(r,{}),null);
 assert.equal(campaignTrustRecipient(r),null);
 const route=campaignFollowup(r);
 r=recordCampaignFollowup(r,'cipher',route.scenario,{success:false}).record;
 assert.equal(campaignAftermath(r,{}),null);
 r=recordCampaignFollowup(r,'cipher',route.scenario,{success:true}).record;
 const after=campaignAftermath(r,{});
 assert.equal(after.recipient,'cipher');assert.equal(after.name,'Cipher');
 assert.equal(campaignTrustRecipient(r),'cipher');
 assert.match(after.closing,/archivos reservados/);
 assert.match(after.closing,/financiador de Black Ledger queda identificado/);
 assert.equal(after.trustLabel,'Contacto de confianza: Cipher');
});
test('the closing reflects evidence quality and the squad conduct, never fabricated facts',()=>{
 const full=campaignAftermath(complete('iris'),{mercenary:{conduct:[]}});
 assert.match(full.closing,/canal diplomático/);
 assert.match(full.closing,/sin dejar un rastro de sangre/);
 assert.equal(full.brute,false);
 const partial=campaignAftermath(complete('cipher',[true,false,true]),{});
 assert.match(partial.closing,/parcialmente en la sombra/);
 const brute=campaignAftermath(complete('iris'),{mercenary:{conduct:['loud','loud','loud']}});
 assert.equal(brute.brute,true);
 assert.match(brute.closing,/marcado por la violencia/);
 assert.doesNotMatch(brute.closing,/sin dejar un rastro de sangre/);
});
test('unknown legacy evidence stays explicitly uncertain in the closing',()=>{
 const r=complete('cipher');delete r[1].evidence;
 const after=campaignAftermath(r,{});
 assert.match(after.closing,/alcance real de la investigación queda incierto/);
 assert.doesNotMatch(after.closing,/queda identificado/);
});
test('the casebook surfaces the desenlace only for a completed campaign',()=>{
 assert.equal(campaignCasebook(null,{}).aftermath,null);
 const book=campaignCasebook(complete('iris'),{});
 assert.equal(book.aftermath.recipient,'iris');
 assert.match(book.aftermath.closing,/canal diplomático/);
 assert.equal(book.aftermath.title,'Desenlace · Black Ledger');
});
