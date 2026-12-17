import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignServiceIdentity} from '../src/campaignIdentity.js';
import {operativeCareer} from '../src/career.js';
import {finalizedServiceLosses} from '../src/operativeLossEvidence.js';
test('hired identities have their own career and cannot inherit the occupied slot',()=>{
 const marea={name:'Vega',serviceId:'merc-marea'};
 assert.equal(campaignServiceIdentity(marea),'merc-marea');
 assert.equal(campaignServiceIdentity({name:'Vega',serviceId:'merc-fake'}),null);
 assert.equal(operativeCareer({Vega:{xp:900},'merc-marea':{xp:15}},marea).xp,15);
});
test('confirmed mercenary losses use their real identity, not their displayed slot',()=>{
 const agents=[{name:'Vega',serviceId:'merc-marea',hp:0,downed:false,bleed:null},{name:'Echo',serviceId:'Echo',hp:100}];
 assert.deepEqual(finalizedServiceLosses({phase:'failed',agents}),[{serviceId:'merc-marea',reason:'confirmed-death'}]);
 agents[0].downed=true;
 assert.deepEqual(finalizedServiceLosses({phase:'failed',agents}),[]);
 assert.deepEqual(finalizedServiceLosses({phase:'failed',aborted:true,agents}),[{serviceId:'merc-marea',reason:'accepted-withdrawal'}]);
 assert.deepEqual(finalizedServiceLosses({phase:'completed',agents}),[]);
});
