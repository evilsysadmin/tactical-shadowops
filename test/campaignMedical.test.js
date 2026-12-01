import test from 'node:test';
import assert from 'node:assert/strict';
import {captureCampaignWounds,sanitizeCampaignWounds,campaignDeploymentHp,campaignMedicalPreview} from '../src/campaignMedical.js';
test('only a successful extraction captures real wounds, including a rescued operative',()=>{
 const agents=[{name:'Vega',hp:62,maxHp:110},{name:'Echo',hp:0,maxHp:100,downed:true}];
 assert.equal(captureCampaignWounds(agents,{success:false}),null);
 assert.deepEqual(captureCampaignWounds(agents,{success:true}),{Vega:48,Echo:100});
 assert.equal(campaignDeploymentHp(110,48),82);
 assert.equal(campaignDeploymentHp(100,100),35);
 assert.equal(campaignDeploymentHp(100,0),100);
 assert.equal(campaignDeploymentHp(100,10),100);
 assert.equal(campaignDeploymentHp(25,25),25);
});
test('recovery is a pure preview, bounded and compatible with career health growth',()=>{
 const agents=[{name:'Vega',hp:120,maxHp:120},{name:'Echo',hp:100,maxHp:100}],wounds={Vega:48,Echo:100};
 const expected=[{name:'Vega',hp:92,maxHp:120,missing:28},{name:'Echo',hp:35,maxHp:100,missing:65}];
 assert.deepEqual(campaignMedicalPreview(agents,wounds),expected);
 assert.deepEqual(campaignMedicalPreview(agents,wounds),expected);
 assert.equal(agents[0].hp,120);assert.equal(wounds.Vega,48);
 assert.equal(campaignDeploymentHp(100,undefined),100);
 assert.equal(campaignDeploymentHp(100,-1),100);
 assert.equal(campaignDeploymentHp(100,Number.MAX_SAFE_INTEGER),35);
 assert.deepEqual(sanitizeCampaignWounds({Vega:'48',Echo:0,other:99}),{Echo:0});
 assert.equal(campaignDeploymentHp(0,50),null);
});

test('medical carryover follows service identity rather than reused callsign',()=>{
 const old=[{name:'Vega',serviceId:'Vega',hp:30,maxHp:100},{name:'Echo',hp:80,maxHp:100}];
 const wounds=captureCampaignWounds(old,{success:true});
 const recruit={name:'Vega',serviceId:'op-recruit-1',hp:100,maxHp:100};
 assert.equal(campaignMedicalPreview([recruit],wounds)[0].hp,100);
 const current=captureCampaignWounds([{...recruit,hp:30}],{success:true});
 assert.deepEqual(current,{'op-recruit-1':70});assert.equal(campaignMedicalPreview([recruit],current)[0].hp,50);
 assert.equal(campaignMedicalPreview([old[0]],current)[0].hp,100);
});
