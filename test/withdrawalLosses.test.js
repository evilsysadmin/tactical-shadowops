import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {initialRoster,readRoster,ROSTER_KEY,planRosterReplacement} from '../src/operativeRoster.js';
import {planWithdrawalLosses,commitWithdrawalLosses} from '../src/withdrawalLosses.js';
import {applyMission,writeCareer,readCareer} from '../src/career.js';
import {missionReport} from '../src/report.js';
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
function withdrawn(mode='turns',down=[0]){
 const sim=makeSim(MAP,{mode});sim.sealDeployment();
 for(const i of down){sim.state.agents[i].hp=0;sim.state.agents[i].downed=true;}
 assert.ok(sim.abortMission());return sim.state;
}
test('only an explicitly abandoned mission produces accepted permanent loss candidates',()=>{
 const roster=initialRoster(),state=withdrawn(),before=JSON.stringify(state);
 const plan=planWithdrawalLosses(roster,state,'Helix');assert.ok(plan.ok);assert.ok(plan.changed);
 assert.deepEqual(plan.casualties,['Vega']);assert.equal(plan.roster.active[0].serviceId,'op-vega-2');
 assert.equal(plan.roster.active[1].serviceId,'Echo');assert.deepEqual(roster.fallen,[]);
 assert.equal(JSON.stringify(state),before);
 assert.equal(planWithdrawalLosses(roster,{...state,aborted:false},'Helix').ok,false);
 assert.equal(planWithdrawalLosses(roster,{...state,phase:'won'},'Helix').ok,false);
 assert.equal(planWithdrawalLosses(roster,{...state,phase:'active'},'Helix').ok,false);
 assert.equal(planWithdrawalLosses(roster,{...state,agents:[{...state.agents[0],hp:NaN},state.agents[1]]},'Helix').ok,false);
 assert.equal(planWithdrawalLosses(plan.roster,state,'Helix').ok,false);
});
test('all survivors require no replacement and a second casualty can be archived in the same revision',()=>{
 const roster=initialRoster(),safe=planWithdrawalLosses(roster,withdrawn('realtime',[]),'Helix');
 assert.ok(safe.ok);assert.equal(safe.changed,false);assert.deepEqual(safe.roster,roster);
 const both=planWithdrawalLosses(roster,withdrawn('realtime',[0,1]),'Helix');
 assert.ok(both.ok);assert.equal(both.roster.revision,1);assert.deepEqual(both.casualties,['Vega','Echo']);
 assert.equal(both.roster.fallen.length,2);
});
test('commit requires matching persisted final service records and rejects retries and stale identities',()=>{
 const storage=memory(),state=withdrawn(),expected={Vega:51,Echo:1},career={Vega:{missions:50,xp:900}};
 assert.equal(commitWithdrawalLosses(storage,0,state,'Helix',expected).reason,'career-not-committed');
 assert.deepEqual(readRoster(storage),initialRoster());
 const final=applyMission(career,state,missionReport(state),'Helix').career;assert.ok(writeCareer(storage,final));
 assert.equal(commitWithdrawalLosses(storage,0,state,'Wrong operation',expected).reason,'career-not-committed');
 assert.equal(commitWithdrawalLosses(storage,0,state,'Helix',{Vega:50,Echo:1}).reason,'career-not-committed');
 const result=commitWithdrawalLosses(storage,0,state,'Helix',expected);assert.ok(result.ok);assert.ok(result.changed);
 assert.deepEqual(readRoster(storage),result.roster);assert.equal(readCareer(storage).Vega.xp,910);
 assert.equal(commitWithdrawalLosses(storage,0,state,'Helix',expected).reason,'stale-revision');
 assert.equal(commitWithdrawalLosses(storage,1,state,'Helix',expected).reason,'invalid-withdrawal');
});
test('storage failure preserves the previous roster and the already saved veteran history',()=>{
 const storage=memory(),state=withdrawn();
 const final=applyMission({},state,missionReport(state),'Helix').career;assert.ok(writeCareer(storage,final));
 const fail={getItem:storage.getItem,setItem(k,v){if(k===ROSTER_KEY)throw Error('quota');storage.setItem(k,v);}};
 assert.equal(commitWithdrawalLosses(fail,0,state,'Helix',{Vega:1,Echo:1}).reason,'storage');
 assert.deepEqual(readRoster(storage),initialRoster());assert.equal(readCareer(storage).Vega.journal[0].casualty,true);
 assert.ok(commitWithdrawalLosses(storage,0,state,'Helix',{Vega:1,Echo:1}).ok);
});
