import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGNS,BLACK_LEDGER,BIOLAB_COPY,resolveCampaignStage,readCampaign,writeCampaign,recordCampaignOutcome,nextCampaignStage,campaignHandoff,chooseCampaignHandoff,campaignFollowup,recordCampaignFollowup,campaignDistinctions} from '../src/campaign.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v)};};
const finish=(r,i,camp,secured=true)=>recordCampaignOutcome(r,i,camp.stages[i].scenario,{success:true,intelAvailable:true,intelSecured:secured},[],camp).record;
test('the registry exposes two investigations with distinct chapters and keys',()=>{
 assert.deepEqual(Object.keys(CAMPAIGNS).sort(),['biolab-copy','black-ledger']);
 assert.equal(BLACK_LEDGER.stages.length,5);
 assert.equal(BIOLAB_COPY.stages.length,3);
 assert.deepEqual(BIOLAB_COPY.stages.map(s=>s.scenario),['lab-v1','consulate-v1','hotel-v1']);
 assert.notEqual(BIOLAB_COPY.key,BLACK_LEDGER.key);
});
test('stage resolution is per campaign id and scenario',()=>{
 assert.equal(resolveCampaignStage('biolab-copy','0','lab-v1'),0);
 assert.equal(resolveCampaignStage('biolab-copy','2','hotel-v1'),2);
 assert.equal(resolveCampaignStage('biolab-copy','0','bank-v1'),null);
 assert.equal(resolveCampaignStage('black-ledger','1','bank-v1'),1);
 assert.equal(resolveCampaignStage('unknown','0','lab-v1'),null);
});
test('each campaign keeps its own storage and progress',()=>{
 const s=storage();
 let b=null;for(let i=0;i<BIOLAB_COPY.stages.length;i++)b=finish(b,i,BIOLAB_COPY);
 assert.ok(writeCampaign(s,b,BIOLAB_COPY));
 assert.equal(nextCampaignStage(readCampaign(s,BIOLAB_COPY),BIOLAB_COPY),null);
 assert.equal(nextCampaignStage(readCampaign(s,BLACK_LEDGER),BLACK_LEDGER),0);
});
test('the second campaign handoff, follow-up and distinctions use its own prefix',()=>{
 let r=null;for(let i=0;i<BIOLAB_COPY.stages.length;i++)r=finish(r,i,BIOLAB_COPY);
 assert.deepEqual(campaignHandoff(r,BIOLAB_COPY),{recipient:null,label:null});
 r=chooseCampaignHandoff(r,'iris',BIOLAB_COPY).record;
 assert.equal(campaignFollowup(r,BIOLAB_COPY).scenario,'consulate-v1');
 r=recordCampaignFollowup(r,'iris','consulate-v1',{success:true},BIOLAB_COPY).record;
 const ids=campaignDistinctions(r,BIOLAB_COPY).map(a=>a.id);
 assert.ok(ids.includes('biolab-closed'));
 assert.ok(ids.includes('biolab-iris'));
 assert.ok(ids.every(id=>id.startsWith('biolab-')));
 let l=null;for(let i=0;i<BLACK_LEDGER.stages.length;i++)l=finish(l,i,BLACK_LEDGER);
 l=chooseCampaignHandoff(l,'cipher',BLACK_LEDGER).record;
 l=recordCampaignFollowup(l,'cipher','hotel-v1',{success:true},BLACK_LEDGER).record;
 assert.ok(campaignDistinctions(l,BLACK_LEDGER).every(a=>a.id.startsWith('ledger-')));
});
