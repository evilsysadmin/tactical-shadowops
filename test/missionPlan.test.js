import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {missionContract} from '../src/contracts.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {briefingSummary} from '../src/briefingView.js';
import {chargesLeft,planCountdown,planDone,planMark,planPlaces,planRoute,validPlan} from '../src/missionPlan.js';
const planned=SIDE_JOBS.filter(j=>j.plan),job=id=>SIDE_JOBS.find(j=>j.id===id);
const make=(j,seed=7)=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:j.crew??(j.tier==='street'?'street':'private'),encounterSeed:seed});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const settle=s=>{for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}};
const calm=(s,keep)=>s.state.guards.forEach((g,i)=>{if(i!==keep){g.hp=0;g.mode='down';g.discovered=true;g.missed=true;}});
const at=(a,p)=>Object.assign(a,{x:p.x,y:p.y,route:[]});
const leave=s=>{s.state.agents.forEach((a,i)=>at(a,{x:s.exit.x+i*.6,y:s.exit.y}));pass(s);};
const plant=s=>{for(const c of s.state.security.charges){at(s.state.agents[0],c);s.state.agents[0].ap=s.state.agents[0].apMax;assert.ok(s.hack(0,{kind:'charge',target:c.id}),c.id);settle(s);}};
test('there are jobs of every kind, from the first errands to the big clients',()=>{
 for(const kind of ['sabotage','breakout','hunt'])assert.ok(planned.filter(j=>j.plan.kind===kind).length>=3,kind);
 assert.ok(planned.some(j=>j.odd)&&planned.some(j=>j.minReputation>=24));
});
test('every planned job can be walked: places stand on free floor and the crew starts unseen',()=>{
 for(const j of planned)for(const seed of [3,11,42]){
  assert.ok(validPlan(j.plan),j.id);const s=make(j,seed),free=(p,what)=>{assert.ok(s.geometry.clearWalk(p,p),j.id+' '+what);assert.ok(s.path(p,s.exit)?.length,j.id+' way out from '+what);};
  for(const c of s.state.security.charges??[])free(c,c.id);
  s.state.agents.forEach(a=>free(a,a.name));if(j.plan.kind==='hunt')free(planMark(s.state),'mark');
  assert.ok(Math.hypot(...['x','y'].map(k=>s.state.agents[0][k]-s.exit[k]))>4===(j.plan.kind==='breakout'),j.id+' starts where it should');
  pass(s);assert.equal(s.state.compromised,false,j.id+' seed '+seed);assert.ok(s.state.agents.every(a=>a.exposure===0),j.id+' seed '+seed+' seen at once');
  assert.doesNotMatch(JSON.stringify(briefingSummary(s)).slice(0,900),/expediente está/i,j.id);assert.ok(contractRequirements(j).length);
 }
});
test('charges go in any order, the last one starts the clock, and being out in time wins',()=>{
 const j=job('rook-docks-burn'),s=make(j);calm(s);leave(s);assert.equal(s.state.phase,'active','nothing planted, nobody leaves');
 s.state.security.charges.reverse();plant(s);assert.equal(chargesLeft(s.state),0);assert.equal(planCountdown(s.state),'EXPLOSIÓN · 6 TURNOS');assert.equal(planPlaces(s).length,0);
 const t=make(j);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.equal(t.state.plan.left,6);assert.equal(make(job('rook-docks')).restore(s.snapshot()),false,'another contract cannot take this save');
 leave(s);assert.equal(s.state.phase,'won');assert.ok(contractFulfilled(j,missionReport(s.state)));
});
test('staying to watch is the end',()=>{
 const s=make(job('cipher-lab-purge'));calm(s);plant(s);for(let i=0;i<6&&s.state.phase==='active';i++)pass(s);
 assert.equal(s.state.phase,'failed');assert.equal(missionReport(s.state).planFailed,true);
});
test('a lock-in needs nothing but the door; after a while somebody finds the room empty',()=>{
 const j=job('rook-club-locked'),s=make(j);for(let i=0;i<3;i++)pass(s);assert.equal(s.state.plan.found,true);
 assert.ok(s.state.guards.some(g=>g.mode==='investigate'||g.engaged));
 const t=make(j);calm(t);leave(t);assert.equal(t.state.phase,'won');assert.equal(missionReport(t.state).plan,'breakout');
});
test('the marked man leaves at his hour, sooner if he hears shooting, and the night is lost with him',()=>{
 for(const j of planned.filter(j=>j.plan.kind==='hunt')){
  const s=make(j);calm(s,j.plan.guard);s.state.agents.forEach((a,i)=>Object.assign(a,{hidden:0}));let n=0;
  while(s.state.phase==='active'&&n++<40)pass(s);
  assert.equal(s.state.phase,'failed',j.id);assert.equal(s.state.plan.gone,true,j.id);assert.ok(n>j.plan.leaves&&n<j.plan.leaves+22,j.id+' '+n);
 }
 const s=make(job('rook-warehouse-mark'));calm(s,3);s.state.compromised=true;pass(s);assert.ok(s.state.plan.leaving||s.state.plan.left<=2);
});
test('dropping him is the whole job, whoever else is standing',()=>{
 const j=job('rook-warehouse-mark'),s=make(j);assert.equal(planDone(s.state),false);const m=planMark(s.state);m.hp=0;m.mode='down';
 for(const g of s.state.guards)if(g!==m)Object.assign(g,{x:17.5,y:9.5,points:[[17,9]],index:0,route:[]});
 leave(s);assert.equal(s.state.phase,'won');assert.ok(contractFulfilled(j,missionReport(s.state)));
});
test('the line on the briefing sheet goes where the job is, not to a folder nobody asked for',()=>{
 for(const j of planned){
  const sim=make(j,3),route=planRoute(sim);assert.ok(route?.length>1,j.id);
  const near=p=>route.some(r=>Math.hypot(r.x-p.x,r.y-p.y)<1.1);
  for(const p of j.plan.kind==='breakout'?[sim.state.agents[0]]:planPlaces(sim))assert.ok(near(p),j.id+' '+p.label);
 }
});
test('the side challenge never asks to leave the marked man standing',()=>{
 for(const j of planned.filter(j=>j.plan.kind==='hunt'))for(let code=0;code<30;code++){const sim=make(j);assert.notEqual(missionContract({state:sim.state,scenario:j.scenario,operation:{code}}).id,'pacifist');}
});
