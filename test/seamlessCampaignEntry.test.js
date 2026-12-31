import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignLocked,campaignThread,mercenaryBoard,CAMPAIGN_REPUTATION} from '../src/mercenaryCampaign.js';
import {sanitizeCampaign} from '../src/campaign.js';
const fresh=sanitizeCampaign(null);
const helixWallet={settled:1,mercenary:{reputation:0,story:{helix:{run:1}}}};
test('the Biolab copy opens Black Ledger from a routine contract, no reputation grind',()=>{
 assert.equal(campaignLocked(fresh,helixWallet),null);
 assert.equal(mercenaryBoard(fresh,helixWallet).locked,undefined);
 assert.match(campaignThread(fresh,helixWallet),/La copia de Biolab abre el expediente/);
 assert.match(campaignThread(fresh,helixWallet),/Capítulo 1\/3/);
});
test('a fresh account without the copy still waits for reputation and announces no plot',()=>{
 assert.deepEqual(campaignLocked(fresh,{mercenary:{reputation:3}}),{reputation:3,required:CAMPAIGN_REPUTATION});
 assert.doesNotMatch(campaignThread(fresh,{mercenary:{reputation:3}}),/Biolab|Black Ledger/);
});
test('street reputation remains an alternative way in without the copy',()=>{
 assert.equal(campaignLocked(fresh,{mercenary:{reputation:CAMPAIGN_REPUTATION}}),null);
 assert.doesNotMatch(campaignThread(fresh,{mercenary:{reputation:CAMPAIGN_REPUTATION}}),/Biolab/);
});
test('a begun campaign is never locked even without reputation or copy',()=>{
 assert.equal(campaignLocked(sanitizeCampaign([{attempts:1,completed:false}]),{mercenary:{reputation:0}}),null);
});
