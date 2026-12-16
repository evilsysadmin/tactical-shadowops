import test from 'node:test';
import assert from 'node:assert/strict';
import {finalizedServiceLosses} from '../src/operativeLossEvidence.js';
import {missionReport} from '../src/report.js';
const fresh=()=>({phase:'failed',agents:[{name:'Vega',serviceId:'op-vega-2',hp:0,maxHp:100,downed:false,bleed:null},{name:'Echo',hp:90,maxHp:100}],time:0,playerShots:0,neutralized:0,alert:0});
test('confirmed death follows service identity rather than the squad callsign',()=>{
 const state=fresh(),expected=[{serviceId:'op-vega-2',reason:'confirmed-death'}];
 const before=JSON.stringify(state);
 assert.deepEqual(finalizedServiceLosses(state),expected);
 assert.deepEqual(missionReport(state).serviceLosses,expected);
 assert.equal(JSON.stringify(state),before);
});
test('incapacitation, incomplete evidence and successful extraction do not imply permanent loss',()=>{
 const state=fresh(),a=state.agents[0];
 a.downed=true;a.bleed=2;
 assert.deepEqual(finalizedServiceLosses(state),[]);
 assert.equal(missionReport(state).serviceLosses,undefined);
 state.phase='won';
 assert.deepEqual(finalizedServiceLosses(state),[]);
 state.phase='active';assert.deepEqual(finalizedServiceLosses(state),[]);
 state.phase='failed';state.aborted=true;
 assert.deepEqual(finalizedServiceLosses(state),[{serviceId:'op-vega-2',reason:'accepted-withdrawal'}]);
 a.downed=false;delete a.bleed;
 assert.deepEqual(finalizedServiceLosses(state),[]);
});
test('ambiguous and malformed roster evidence is not admitted',()=>{
 const state=fresh();state.agents[1].serviceId='op-vega-2';
 assert.deepEqual(finalizedServiceLosses(state),[]);
 state.agents[1].serviceId='Echo';state.agents[1].hp=NaN;
 assert.deepEqual(finalizedServiceLosses(state),[]);
 assert.deepEqual(finalizedServiceLosses({phase:'failed',agents:[state.agents[0]]}),[]);
});
