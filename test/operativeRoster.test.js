import test from 'node:test';
import assert from 'node:assert/strict';
import {ROSTER_KEY,initialRoster,validateRoster,planRosterReplacement,readRoster,commitRosterReplacement,bindRosterToMission,rosterMatchesMission} from '../src/operativeRoster.js';
import {isLocalProgressKey} from '../src/localProgressReset.js';
import {operativeCareer} from '../src/career.js';
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('legacy roster has two independent identities and does not fabricate fallen operatives',()=>{
 const roster=initialRoster();assert.deepEqual(roster.active.map(a=>a.serviceId),['Vega','Echo']);assert.deepEqual(roster.fallen,[]);
 assert.deepEqual(readRoster(memory()),roster);assert.ok(isLocalProgressKey(ROSTER_KEY));
});
test('replacement archives the exact old service identity and allocates an untouched recruit',()=>{
 const initial=initialRoster(),plan=planRosterReplacement(initial,['Vega'],'Black Envelope');
 assert.ok(plan.ok);assert.equal(initial.revision,0);assert.deepEqual(initial.fallen,[]);
 assert.deepEqual(plan.roster.fallen,[{slot:'Vega',serviceId:'Vega',generation:1,operation:'Black Envelope'}]);
 assert.equal(plan.roster.active[0].serviceId,'op-vega-2');assert.equal(plan.roster.active[1].serviceId,'Echo');
 assert.equal(operativeCareer({Vega:{xp:900}},plan.roster.active[0]).xp,0);
 const next=planRosterReplacement(plan.roster,['op-vega-2','Echo'],'Helix');
 assert.ok(next.ok);assert.equal(next.roster.active[0].serviceId,'op-vega-3');assert.equal(next.roster.active[1].serviceId,'op-echo-2');
 assert.equal(new Set([...next.roster.active,...next.roster.fallen].map(a=>a.serviceId)).size,5);
 assert.equal(planRosterReplacement(next.roster,['Vega'],'Replay').ok,false);
 assert.equal(planRosterReplacement(next.roster,['op-vega-3','op-vega-3'],'Duplicate').ok,false);
});
test('roster persistence rejects stale writes and storage failures without resetting history',()=>{
 const storage=memory();const first=commitRosterReplacement(storage,0,['Echo'],'Helix');assert.ok(first.ok);
 assert.deepEqual(readRoster(storage),first.roster);
 assert.equal(commitRosterReplacement(storage,0,['Vega'],'Old tab').reason,'stale-revision');
 assert.equal(commitRosterReplacement(storage,1,['Echo'],'Duplicate').ok,false);
 const broken={getItem:k=>storage.getItem(k),setItem(){throw Error('quota');}};
 assert.equal(commitRosterReplacement(broken,1,['Vega'],'Quota').reason,'storage');assert.deepEqual(readRoster(storage),first.roster);
 storage.setItem(ROSTER_KEY,'{broken');assert.equal(readRoster(storage),null);
 assert.equal(commitRosterReplacement(storage,0,['Vega'],'Corrupt').ok,false);assert.equal(storage.getItem(ROSTER_KEY),'{broken');
});
test('invalid and future roster records cannot restore archived identities',()=>{
 const roster=planRosterReplacement(initialRoster(),['Vega'],'Helix').roster;
 assert.equal(validateRoster({...roster,version:2}),null);
 assert.equal(validateRoster({...roster,active:initialRoster().active}),null);
 assert.equal(validateRoster({...roster,fallen:[]}),null);
 assert.equal(validateRoster({...roster,fallen:[...roster.fallen,...roster.fallen]}),null);
 assert.equal(validateRoster({...roster,revision:9}),null);
});

import {makeSim,MAP} from '../src/sim.js';
import {applyCareer} from '../src/career.js';
test('active roster binds before career initialization and rejects stale mission identities',()=>{
 const roster=planRosterReplacement(initialRoster(),['Vega'],'Helix').roster;
 const sim=makeSim(MAP,{mode:'turns'});assert.equal(rosterMatchesMission(sim,roster),false);
 assert.ok(bindRosterToMission(sim,roster));assert.ok(rosterMatchesMission(sim,roster));
 applyCareer(sim,{Vega:{xp:900},Echo:{xp:100}});
 assert.equal(sim.state.agents[0].serviceId,'op-vega-2');assert.equal(sim.state.agents[0].perks.length,0);
 assert.ok(sim.state.agents[1].perks.length>0);
 const snapshot=sim.snapshot(),fresh=makeSim(MAP,{mode:'turns'});
 assert.equal(fresh.restore(snapshot),false);assert.ok(bindRosterToMission(fresh,roster));assert.ok(fresh.restore(snapshot));
 const before=JSON.stringify(fresh.state);assert.equal(bindRosterToMission(fresh,null),false);assert.equal(JSON.stringify(fresh.state),before);
});
