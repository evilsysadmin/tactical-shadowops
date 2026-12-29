import test from 'node:test';
import assert from 'node:assert/strict';
import {mercenaryBoard} from '../src/mercenaryCampaign.js';
import {CAMPAIGN_STAGES,sanitizeCampaign,chooseCampaignHandoff} from '../src/campaign.js';
const complete=()=>CAMPAIGN_STAGES.map(()=>({attempts:1,completed:true,evidence:'secured'}));
test('board uses actual treasury and canonical next stage, not a second balance',()=>{
 const record=sanitizeCampaign(null),wallet={balance:100};
 assert.equal(mercenaryBoard(record,wallet).scenario,CAMPAIGN_STAGES[0].scenario);
 assert.equal(mercenaryBoard(record,wallet).balance,100);
 assert.equal(mercenaryBoard(record,{balance:0}).balance,0);
 assert.equal(mercenaryBoard(record,{}).balance,null);
});
test('existing campaign progression is respected without mutation',()=>{
 const record=sanitizeCampaign([{attempts:1,completed:true}]),before=JSON.stringify(record);
 assert.equal(mercenaryBoard(record,{balance:18}).stage,1);
 assert.equal(JSON.stringify(record),before);
});
test('handoff choice remains canonical and both routes are respected',()=>{
 const record=complete();
 assert.equal(mercenaryBoard(record,{}).kind,'decision');
 for(const recipient of ['cipher','iris']){
  const chosen=chooseCampaignHandoff(record,recipient);
  assert.equal(chosen.accepted,true);
  const board=mercenaryBoard(chosen.record,{balance:50});
  assert.equal(board.kind,'followup');
  assert.equal(board.scenario,recipient==='cipher'?'hotel-v1':'consulate-v1');
 }
});
test('completed campaign without evidence has no fictitious followup',()=>{
 assert.equal(mercenaryBoard(CAMPAIGN_STAGES.map(()=>({attempts:1,completed:true})),{}).kind,'complete');
});
test('Black Ledger waits for street reputation; a begun campaign is never locked',async()=>{
 const {campaignLocked,QUIET_RADIO,CAMPAIGN_REPUTATION}=await import('../src/mercenaryCampaign.js');
 const fresh=sanitizeCampaign(null);
 const board=mercenaryBoard(fresh,{balance:100,mercenary:{reputation:9}});
 assert.deepEqual(board.locked,{reputation:9,required:CAMPAIGN_REPUTATION});
 assert.doesNotMatch(QUIET_RADIO,/Helix|Black Ledger|reputaci|\d/i);
 assert.equal(mercenaryBoard(fresh,{balance:100}).locked.reputation,0);
 assert.equal(mercenaryBoard(fresh,{balance:100,mercenary:{reputation:CAMPAIGN_REPUTATION}}).locked,undefined);
 assert.equal(campaignLocked(sanitizeCampaign([{attempts:1,completed:false}]),{mercenary:{reputation:0}}),null);
 assert.equal(mercenaryBoard(sanitizeCampaign([{attempts:1,completed:true}]),{mercenary:{reputation:0}}).locked,undefined);
});
