import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_ID,CAMPAIGN_STAGES,CAMPAIGN_KEY,sanitizeCampaign,nextCampaignStage,resolveCampaignStage,recordCampaignOutcome,readCampaign,writeCampaign} from '../src/campaign.js';
import {SCENARIOS} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
test('campaign stages name real fixed scenarios and require an explicit matching URL context',()=>{
 for(const [i,stage] of CAMPAIGN_STAGES.entries()){
  assert.ok(SCENARIOS.some(s=>s.id===stage.scenario&&!s.seeded));
  assert.equal(resolveCampaignStage(CAMPAIGN_ID,String(i),stage.scenario),i);
  assert.equal(resolveCampaignStage(null,String(i),stage.scenario),null);
  assert.equal(resolveCampaignStage(CAMPAIGN_ID,String(i),'black-envelope'),null);
 }
 for(const raw of [null,'','01','3','-1'])assert.equal(resolveCampaignStage(CAMPAIGN_ID,raw,'lab-v1'),null);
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
 assert.equal(finish(1,'won').advanced,true);assert.equal(finish(2,'won').advanced,true);assert.equal(nextCampaignStage(record),null);
 assert.equal(finish(2,'won').accepted,false);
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
