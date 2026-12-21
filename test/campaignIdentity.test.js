import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {captureCampaignSupplies,applyCampaignSupplies,previewCampaignSupplies,campaignMedkitCandidates,sanitizeCampaignSupplies} from '../src/campaignSupplies.js';
test('campaign supply carryover is isolated by operative service identity',()=>{
 const old=makeSim(MAP).state.agents[0];old.loadout.slots.primary.magazine=0;old.loadout.slots.primary.reserve=0;old.loadout.medkits=0;
 const legacy=captureCampaignSupplies([old],{success:true});
 const recruit=makeSim(MAP).state.agents[0];recruit.serviceId='op-recruit-1';
 const before=JSON.stringify(recruit.loadout);
 assert.deepEqual(applyCampaignSupplies([recruit],legacy),[]);assert.equal(JSON.stringify(recruit.loadout),before);
 assert.deepEqual(campaignMedkitCandidates([recruit],legacy),[]);
 const own=captureCampaignSupplies([{...old,serviceId:recruit.serviceId}],{success:true});
 assert.equal(own['op-recruit-1'].rounds,legacy.Vega.rounds);
 assert.deepEqual(campaignMedkitCandidates([recruit],own),['Vega']);
 const preview=previewCampaignSupplies([recruit],own,'standard');
 assert.equal(JSON.stringify(recruit.loadout),before);
 assert.deepEqual(applyCampaignSupplies([recruit],own),preview);
 assert.deepEqual(sanitizeCampaignSupplies({other:{rounds:5,medkits:1}}),{});
});
test('typed campaign ammunition stays in its own caliber after changing weapons',()=>{
 const a=makeSim(MAP).state.agents[0];
 const stored={[a.serviceId]:{rounds:9,medkits:0,roundsByCaliber:{'.25 ACP':9}}};
 applyCampaignSupplies([a],stored);
 // The equipped 9 mm weapon receives only the campaign's new 9 mm issue.
 assert.equal(a.loadout.slots.primary.magazine+a.loadout.slots.primary.reserve,12);
});
