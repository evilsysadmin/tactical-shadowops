import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {contractFulfilled} from '../src/mercenaryContractRequirements.js';
import {missionReport} from '../src/report.js';
import {recordConduct,fameNote,isBrute} from '../src/companyFame.js';
const zones=LEVELS.filter(l=>l.combatZone);
const make=(id,seed=7)=>scenarioById(id).make({mode:'turns',encounterTier:'warband',encounterSeed:seed});
const toExit=sim=>sim.state.agents.forEach((a,i)=>Object.assign(a,{x:sim.exit.x+i*.7,y:sim.exit.y}));
const pass=sim=>{sim.endTurn();for(let i=0;i<20;i++)sim.tick(.05);};
const kill=(sim,from=0)=>sim.state.guards.slice(from).forEach(g=>{g.hp=0;});
test('three combat zones, each with one warlord and its contract',()=>{
 assert.equal(zones.length,3);
 for(const level of zones){const sim=make(level.id),ids=sim.state.guards.map(g=>g.profile.id);assert.equal(ids.filter(i=>i==='warlord').length,1);assert.ok(ids.length>=6);assert.equal(SIDE_JOBS.filter(j=>j.combat&&j.scenario===level.id).length,1);}
});
test('it is won by clearing everyone and going back, never with the loot alone',()=>{
 const sim=make('desert-town-v1');sim.state.carrier=0;kill(sim,1);sim.state.guards[0].hp=1;toExit(sim);pass(sim);assert.equal(sim.state.phase,'active');
 sim.state.carrier=null;kill(sim);sim.state.playerShots=40;sim.state.neutralized=6;sim.state.compromised=true;for(let i=0;i<400&&sim.state.phase==='active';i++){if(sim.state.turn.stage==='player')sim.endTurn();sim.tick(.05);}assert.equal(sim.state.phase,'won');
 const report=missionReport(sim.state);assert.equal(report.combatZone,true);assert.equal(report.rank,'S');assert.ok(contractFulfilled(SIDE_JOBS.find(j=>j.id==='mantis-war-town'),report));
});
test('the squad is sent there as enforcers: it never makes them brutes',()=>{
 const war={success:true,shots:40,neutralized:8,combatZone:true};let list=[];for(let i=0;i<5;i++)list=recordConduct(list,war);assert.deepEqual(list,[]);
 const known=['loud','loud','loud'];assert.deepEqual(recordConduct(known,war),known);assert.ok(isBrute(known));
 assert.equal(fameNote({settled:0,mercenary:{conduct:known}},SIDE_JOBS.find(j=>j.combat)),null);
});
test('the last two come looking for the squad, and a save keeps the mission kind',()=>{
 const sim=make('mountain-fort-v1');kill(sim,2);sim.state.compromised=true;sim.endTurn();for(let i=0;i<400&&sim.state.turn.round===1;i++)sim.tick(.05);
 assert.equal(sim.state.lastStand,true);assert.ok(sim.state.guards.slice(0,2).every(g=>g.alerted&&g.route.length));
 assert.ok(make('mountain-fort-v1').restore(sim.snapshot()));
 const other=make('mountain-fort-v1'),snap=structuredClone(sim.snapshot());delete snap.state.eliminateAll;assert.equal(other.restore(snap),false);
});
