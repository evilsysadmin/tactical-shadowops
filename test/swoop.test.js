import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,jobKind} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {SWOOPS,handsOn,planBriefing,planCountdown,planDone,planObjective,planPlaces,planResult,validPlan} from '../src/missionPlan.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {pickContextDevice} from '../src/contextTarget.js';
const jobs=SIDE_JOBS.filter(j=>['convoy','exchange'].includes(j.plan?.haul));
const make=j=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:'private',encounterSeed:7});
const at=(a,p)=>Object.assign(a,{x:p.x,y:p.y,route:[]});
const calm=s=>s.state.guards.forEach(g=>{g.hp=0;g.mode='down';g.discovered=true;g.missed=true;});
const grab=(s,id)=>{const a=s.state.agents[0];at(a,s.state.security.charges.find(c=>c.id===id));a.ap=a.apMax;const ok=s.hack(0,{kind:'charge',target:id});for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}return ok;};
const turn=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const home=s=>{s.state.agents.forEach((a,i)=>at(a,{x:s.exit.x+i*.6,y:s.exit.y}));turn(s);};
test('two hits on the move, each its own kind of night, with a plan that holds',()=>{
 assert.deepEqual(jobs.map(j=>j.plan.haul).sort(),['convoy','exchange']);assert.ok(SWOOPS.convoy);assert.equal(new Set(jobs.map(jobKind)).size,2);
 for(const j of jobs){assert.ok(validPlan(j.plan));assert.ok(contractRequirements(j).some(r=>/antes de/.test(r)),contractRequirements(j).join());}
 assert.equal(validPlan({...jobs[0].plan,haul:'toString'}),false);assert.equal(validPlan({...jobs[0].plan,leaves:0}),false);assert.equal(handsOn({kind:'swoop',haul:'constructor'}),null);
});
test('everything can be reached, taken and carried out before they leave',()=>{
 for(const j of jobs){
  const s=make(j);for(const c of s.state.security.charges)assert.ok(s.path(s.exit,c)?.length,j.id+' '+c.id);
  calm(s);assert.match(planCountdown(s.state),/\d/);assert.equal(planPlaces(s).length,j.plan.charges.length);
  const first=s.state.security.charges[0];assert.equal(pickContextDevice(s,first.x,first.y).label,SWOOPS[j.plan.haul].act);
  for(const c of s.state.security.charges)assert.ok(grab(s,c.id),c.id);
  assert.ok(planDone(s.state));assert.equal(planCountdown(s.state),'');assert.equal(planObjective(s.state),'LO TENÉIS TODO · SALID');
  const t=make(j);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.equal(t.state.plan.haul,j.plan.haul);
  home(s);assert.equal(s.state.phase,'won');assert.ok(contractFulfilled(j,{...missionReport(s.state),success:true}));
 }
});
test('whoever is slow watches them leave, and half the load is no load',()=>{
 for(const j of jobs){
  const s=make(j);calm(s);assert.ok(grab(s,j.plan.charges[0].id));home(s);assert.equal(s.state.phase,'active');
  for(let i=0;i<j.plan.leaves+1&&s.state.phase==='active';i++)turn(s);
  assert.equal(s.state.phase,'failed');assert.equal(planResult(s.state,false)[2],false);assert.equal(contractFulfilled(j,{...missionReport(s.state),success:false}),false);
 }
});
