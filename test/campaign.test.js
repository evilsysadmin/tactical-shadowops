import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_ID,CAMPAIGN_STAGES,CAMPAIGN_KEY,sanitizeCampaign,nextCampaignStage,resolveCampaignStage,recordCampaignOutcome,readCampaign,writeCampaign,campaignStageMedical,applyCampaignMedical,applyCampaignStageSupplies,previewCampaignStageSupplies,campaignStageMedkitCandidates} from '../src/campaign.js';
import {SCENARIOS} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
test('campaign stages name real fixed scenarios and require an explicit matching URL context',()=>{
 for(const [i,stage] of CAMPAIGN_STAGES.entries()){
  assert.ok(SCENARIOS.some(s=>s.id===stage.scenario&&!s.seeded));
  assert.equal(resolveCampaignStage(CAMPAIGN_ID,String(i),stage.scenario),i);
  assert.equal(resolveCampaignStage(null,String(i),stage.scenario),null);
  assert.equal(resolveCampaignStage(CAMPAIGN_ID,String(i),'black-envelope'),null);
 }
 for(const raw of [null,'','01',String(CAMPAIGN_STAGES.length),'-1'])assert.equal(resolveCampaignStage(CAMPAIGN_ID,raw,'lab-v1'),null);
});
test('the investigation escalates through the consulate and the rail route before Muelle 9',()=>{
 const at=sc=>CAMPAIGN_STAGES.findIndex(s=>s.scenario===sc);
 assert.equal(at('lab-v1'),0);
 assert.ok(at('bank-v1')<at('consulate-v1'));
 assert.ok(at('consulate-v1')<at('rail-yard-v1'));
 assert.ok(at('rail-yard-v1')<at('docks-v1'));
 assert.equal(at('docks-v1'),CAMPAIGN_STAGES.length-1);
});
test('campaign records only current stage outcomes, advances on success and cannot skip or repeat completed stages',()=>{
 let record=sanitizeCampaign(null);
 const finish=(index,phase)=>{
  const stage=CAMPAIGN_STAGES[index],sim=SCENARIOS.find(s=>s.id===stage.scenario).make({mode:'turns'});
  sim.state.phase=phase;
  const result=recordCampaignOutcome(record,index,stage.scenario,missionReport(sim.state));record=result.record;return result;
 };
 assert.equal(finish(1,'won').accepted,false);
 assert.equal(finish(0,'active').accepted,false);
 assert.equal(finish(0,'failed').advanced,false);assert.equal(nextCampaignStage(record),0);
 assert.equal(finish(0,'won').advanced,true);assert.equal(record[0].attempts,2);assert.ok(record[0].score>0);
 assert.equal(finish(0,'won').accepted,false);assert.equal(nextCampaignStage(record),1);
 assert.equal(finish(1,'won').advanced,true);
 for(let i=2;i<CAMPAIGN_STAGES.length;i++)assert.equal(finish(i,'won').advanced,true);
 assert.equal(nextCampaignStage(record),null);
 assert.equal(finish(CAMPAIGN_STAGES.length-1,'won').accepted,false);
});
test('campaign saves survive reload and corrupted later stages never unlock early',()=>{
 let raw;const storage={setItem:(key,v)=>{assert.equal(key,CAMPAIGN_KEY);raw=v;},getItem:()=>raw};
 const first=recordCampaignOutcome(null,0,'lab-v1',{success:true,score:1000}).record;
 assert.ok(writeCampaign(storage,first));assert.deepEqual(readCampaign(storage),first);
 assert.equal(nextCampaignStage(readCampaign(storage)),1);
 raw='{bad';assert.equal(nextCampaignStage(readCampaign(storage)),0);
 const corrupt=sanitizeCampaign([{attempts:0,completed:true},{attempts:9,completed:true,score:999},{attempts:1,completed:true}]);
 assert.equal(nextCampaignStage(corrupt),0);assert.equal(corrupt[1].attempts,0);
 assert.equal(writeCampaign(null,first),false);
});


test('successful stage wounds persist and affect only the next campaign deployment',()=>{
 const agents=[{name:'Vega',hp:42,maxHp:100},{name:'Echo',hp:0,maxHp:100}];
 let r=recordCampaignOutcome(null,0,'lab-v1',{success:true,score:900},agents).record;
 assert.deepEqual(r[0].wounds,{Vega:58,Echo:100});
 const fresh=()=>[{name:'Vega',hp:110,maxHp:110},{name:'Echo',hp:100,maxHp:100}];
 const a=fresh();assert.deepEqual(applyCampaignMedical(r,0,a),[]);assert.equal(a[0].hp,110);
 assert.deepEqual(campaignStageMedical(r,null,a),[]);assert.deepEqual(campaignStageMedical(r,2,a),[]);
 applyCampaignMedical(r,1,a);assert.deepEqual(a.map(x=>x.hp),[72,35]);
 applyCampaignMedical(r,1,a);assert.deepEqual(a.map(x=>x.hp),[72,35]);
 r=recordCampaignOutcome(r,1,'bank-v1',{success:false,score:0},[{name:'Vega',hp:1,maxHp:110}]).record;
 const retry=fresh();applyCampaignMedical(r,1,retry);assert.deepEqual(retry.map(x=>x.hp),[72,35]);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCampaign(storage,r));assert.deepEqual(readCampaign(storage),r);
 const legacy=sanitizeCampaign([{attempts:1,completed:true,score:900}]);const old=fresh();applyCampaignMedical(legacy,1,old);assert.deepEqual(old.map(x=>x.hp),[110,100]);
 r=recordCampaignOutcome(r,1,'bank-v1',{success:true,score:800},[{name:'Vega',hp:80,maxHp:110},{name:'Echo',hp:70,maxHp:100}]).record;
 const next=fresh();applyCampaignMedical(r,2,next);assert.deepEqual(next.map(x=>x.hp),[100,90]);
});


test('campaign supply carryover is bounded by fresh loadout, independent of weapon changes and failed retries',()=>{
 const first=SCENARIOS.find(s=>s.id==='lab-v1').make({mode:'turns'});
 first.state.phase='won';
 for(const a of first.state.agents){a.loadout.slots.primary.magazine=2;a.loadout.slots.primary.reserve=3;a.loadout.medkits=0;}
 let record=recordCampaignOutcome(null,0,'lab-v1',missionReport(first.state),first.state.agents).record;
 assert.deepEqual(record[0].supplies,{Vega:{rounds:5,roundsByCaliber:{'9 × 19 mm':5},medkits:0},Echo:{rounds:5,roundsByCaliber:{'9 × 19 mm':5},medkits:0}});
 const deploy=()=>{const s=SCENARIOS.find(x=>x.id==='bank-v1').make({mode:'turns'});assert.ok(s.armoryEquip(0,'primary','p90'));s.state.difficulty='scarce-resources';s.sealDeployment();return s;};
 const a=deploy();assert.deepEqual(applyCampaignStageSupplies(record,null,a.state.agents),[]);
 const firstLoad=applyCampaignStageSupplies(record,1,a.state.agents);assert.deepEqual(firstLoad.map(x=>x.rounds),[17,17]);assert.equal(firstLoad.reduce((n,x)=>n+x.medkits,0),1);
 const fail=recordCampaignOutcome(record,1,'bank-v1',{success:false,score:0},a.state.agents).record;
 const b=deploy();assert.deepEqual(applyCampaignStageSupplies(fail,1,b.state.agents),firstLoad);
 assert.deepEqual(fail[1].supplies,{});
 const legacy=sanitizeCampaign([{attempts:1,completed:true,score:900}]);assert.deepEqual(applyCampaignStageSupplies(legacy,1,deploy().state.agents),[]);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCampaign(storage,fail));assert.deepEqual(readCampaign(storage),fail);
});


test('campaign supply preview exactly matches deployed inventory without changing briefing state',()=>{
 const stage=SCENARIOS.find(x=>x.id==='bank-v1').make({mode:'turns'});
 const previous=sanitizeCampaign([{attempts:1,completed:true,score:900,supplies:{Vega:{rounds:11,medkits:0},Echo:{rounds:100,medkits:1}}}]);
 assert.ok(stage.armoryEquip(0,'primary','p90'));stage.state.difficulty='scarce-resources';
 const before=JSON.stringify(stage.state.agents),preview=previewCampaignStageSupplies(previous,1,stage.state.agents,stage.state.difficulty);
 assert.equal(JSON.stringify(stage.state.agents),before);assert.equal(preview[0].rounds,23);assert.equal(preview[0].medkits,1);
 assert.deepEqual(previewCampaignStageSupplies(previous,null,stage.state.agents,stage.state.difficulty),[]);
 stage.sealDeployment();assert.deepEqual(applyCampaignStageSupplies(previous,1,stage.state.agents),preview);
});


test('manual campaign medical allocation respects capacity and matches the real deployment',()=>{
 const record=sanitizeCampaign([{attempts:1,completed:true,score:900,supplies:{Vega:{rounds:5,medkits:0},Echo:{rounds:5,medkits:1}}}]);
 const fresh=()=>SCENARIOS.find(x=>x.id==='bank-v1').make({mode:'turns'});
 for(const [choice,expected] of [['auto',[1,1]],['Vega',[1,1]],['Echo',[0,2]],['invalid',[1,1]]]){
  const s=fresh(),before=JSON.stringify(s.state.agents);assert.deepEqual(campaignStageMedkitCandidates(record,1,s.state.agents),['Vega','Echo']);
  const p=previewCampaignStageSupplies(record,1,s.state.agents,'standard',choice);assert.deepEqual(p.map(r=>r.medkits),expected);assert.equal(JSON.stringify(s.state.agents),before);
  s.sealDeployment();assert.deepEqual(applyCampaignStageSupplies(record,1,s.state.agents,choice),p);
 }
 const full=sanitizeCampaign([{attempts:1,completed:true,supplies:{Vega:{rounds:5,medkits:2},Echo:{rounds:5,medkits:0}}}]);const s=fresh();
 assert.deepEqual(campaignStageMedkitCandidates(full,1,s.state.agents),['Echo']);assert.deepEqual(previewCampaignStageSupplies(full,1,s.state.agents,'standard','Vega').map(r=>r.medkits),[2,1]);
 assert.deepEqual(campaignStageMedkitCandidates(full,null,s.state.agents),[]);
});
