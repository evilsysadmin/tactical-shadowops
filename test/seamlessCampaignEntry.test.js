import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignLocked,campaignThread,mercenaryBoard,campaignCover,CAMPAIGN_REPUTATION,CAMPAIGN_COVER} from '../src/mercenaryCampaign.js';
import {sanitizeCampaign} from '../src/campaign.js';
import {campaignCasebook} from '../src/campaignCasebook.js';
const fresh=sanitizeCampaign(null);
const helixWallet={settled:1,mercenary:{reputation:0,story:{helix:{run:1}}}};
const namedWallet={mercenary:{reputation:CAMPAIGN_REPUTATION}};
test('the Biolab copy opens Black Ledger from a routine contract, no reputation grind',()=>{
 assert.equal(campaignLocked(fresh,helixWallet),null);
 assert.equal(mercenaryBoard(fresh,helixWallet).locked,undefined);
 assert.match(campaignThread(fresh,helixWallet),/La copia de Biolab abre el expediente/);
 assert.match(campaignThread(fresh,helixWallet),/Capítulo 1\/3/);
});
test('a fresh account without the copy still waits for reputation and announces no plot',()=>{
 assert.deepEqual(campaignLocked(fresh,{mercenary:{reputation:3}}),{reputation:3,required:CAMPAIGN_REPUTATION});
 assert.doesNotMatch(campaignThread(fresh,{mercenary:{reputation:3}}),/Biolab|Black Ledger/);
 assert.equal(campaignCasebook(null,{issued:0,settled:0,mercenary:{reputation:3}}).main.title,'Canal pendiente');
});
test('street reputation brings an anonymous contact that looks like just another job',()=>{
 assert.equal(campaignLocked(fresh,namedWallet),null);
 const board=mercenaryBoard(fresh,namedWallet);
 assert.equal(board.cover,true);
 assert.equal(board.title,CAMPAIGN_COVER.title);
 assert.equal(campaignCover(fresh,namedWallet),CAMPAIGN_COVER);
 assert.match(campaignThread(fresh,namedWallet),/intermediario anónimo/);
 assert.doesNotMatch(campaignThread(fresh,namedWallet),/Biolab|Black Ledger/);
 const book=campaignCasebook(null,{issued:0,settled:0,...namedWallet});
 assert.equal(book.main.title,CAMPAIGN_COVER.title);
 assert.doesNotMatch(book.main.text,/Black Ledger/);
 assert.ok(book.main.rows.every(row=>row.state==='locked'||row.title==='Helix'));
});
test('the first completed chapter lifts the cover and names the investigation',()=>{
 const begun=sanitizeCampaign([{attempts:1,completed:true}]);
 assert.equal(mercenaryBoard(begun,namedWallet).cover,undefined);
 assert.equal(campaignCover(begun,namedWallet),null);
 assert.match(campaignThread(begun,namedWallet),/Black Ledger · Capítulo 2\/3/);
});
test('a begun campaign is never locked even without reputation or copy',()=>{
 assert.equal(campaignLocked(sanitizeCampaign([{attempts:1,completed:false}]),{mercenary:{reputation:0}}),null);
});
