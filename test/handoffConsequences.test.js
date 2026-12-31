import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignRelationship,campaignFallout,grantCampaignTrust,clientConcessionStatus,campaignTrust} from '../src/mercenarySideJobs.js';
import {recordCampaignTrust,readEconomy,ECONOMY_KEY} from '../src/economy.js';
const wallet=(recipient,trustRun,later=[])=>({issued:10,settled:10,mercenary:{reputation:20,campaignTrust:{recipient,run:trustRun},closed:Object.fromEntries(later.map((run,i)=>['j'+i,{id:'j'+i,run,success:true,paid:100}]))}});
test('the chosen recipient trusts the crew immediately, no side-job grind',()=>{
 const r=wallet('cipher',3);
 assert.deepEqual(clientConcessionStatus(r,'Cipher'),{advance:true,negotiated:true,reason:'campaign'});
 assert.equal(campaignRelationship(r,'Cipher').status,'trusted');
 assert.equal(campaignRelationship(r,'Rook'),null);
});
test('the rival is estranged only after two later contracts settle',()=>{
 const early=wallet('cipher',3,[4]);
 assert.equal(campaignRelationship(early,'Iris').status,'pending');
 assert.equal(clientConcessionStatus(early,'Iris').reason,'new-client');
 assert.equal(campaignFallout(early).triggered,false);
 const late=wallet('cipher',3,[4,5]);
 assert.equal(campaignRelationship(late,'Iris').status,'estranged');
 assert.deepEqual(clientConcessionStatus(late,'Iris'),{advance:false,negotiated:false,reason:'campaign-estranged'});
 assert.equal(campaignFallout(late).triggered,true);
 assert.equal(campaignFallout(late).client,'Iris');
 assert.match(campaignFallout(late).message,/Black Ledger/);
});
test('grantCampaignTrust is once-only and validates recipient and run',()=>{
 const base={issued:3,settled:3,mercenary:{reputation:10}};
 const ok=grantCampaignTrust(base,'iris',3);
 assert.equal(ok.ok,true);assert.deepEqual(ok.state.campaignTrust,{recipient:'iris',run:3});
 assert.equal(grantCampaignTrust({...base,mercenary:ok.state},'iris',3).ok,false);
 assert.equal(grantCampaignTrust(base,'nobody',3).ok,false);
 assert.equal(grantCampaignTrust(base,'cipher',99).ok,false);
});
test('normalizeMercenary keeps bounded trust and drops invalid legacy',()=>{
 assert.deepEqual(campaignTrust(wallet('cipher',3)),{recipient:'cipher',run:3});
 assert.equal(campaignTrust({settled:2,mercenary:{campaignTrust:{recipient:'cipher',run:5}}}),null);
 assert.equal(campaignTrust({settled:5,mercenary:{campaignTrust:{recipient:'x',run:3}}}),null);
 assert.equal(campaignTrust({settled:5,mercenary:{}}),null);
});
test('recordCampaignTrust writes the wallet once',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 storage.setItem(ECONOMY_KEY,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:3,settled:3,mercenary:{reputation:10}}));
 assert.equal(recordCampaignTrust(storage,'cipher',3).accepted,true);
 assert.deepEqual(campaignTrust(readEconomy(storage)),{recipient:'cipher',run:3});
 assert.equal(recordCampaignTrust(storage,'cipher',3).accepted,false);
});
