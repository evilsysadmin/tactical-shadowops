import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,jobKind} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {planBriefing,planCountdown,planDone,planObjective,planPlaces,planResult,validPlan} from '../src/missionPlan.js';
import {contractRequirements,unmetContractRequirements} from '../src/mercenaryContractRequirements.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),make=j=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:'private',encounterSeed:7});
const at=(a,p)=>Object.assign(a,{x:p.x,y:p.y,route:[]});
const calm=s=>s.state.guards.forEach(g=>{g.hp=0;g.mode='down';g.discovered=true;g.missed=true;});
const act=(s,id,kind='charge')=>{const a=s.state.agents[0];at(a,(kind==='charge'?s.state.security.charges:s.state.security.computers).find(c=>c.id===id));a.ap=a.apMax;const ok=s.hack(0,{kind,target:id});for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}return ok;};
const turn=s=>{s.endTurn();for(let i=0;i<900&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const home=s=>{s.state.agents.forEach((a,i)=>at(a,{x:s.exit.x-i*.6,y:s.exit.y}));turn(s);};
test('the mail and the bales are taken before the train leaves and the patrol boat comes',()=>{
 for(const id of ['rook-night-mail','mantis-wet-bales']){
  const j=job(id);assert.ok(validPlan(j.plan));const s=make(j);for(const c of s.state.security.charges)assert.ok(s.path(s.exit,c)?.length,c.id);calm(s);
  for(const c of j.plan.charges)assert.ok(act(s,c.id),c.id);assert.ok(planDone(s.state));home(s);assert.equal(s.state.phase,'won',id);
  const late=make(j);calm(late);for(let i=0;i<j.plan.leaves+1&&late.state.phase==='active';i++)turn(late);assert.equal(late.state.phase,'failed');
 }
});
test('the border is crossed from one side to the other, and the footprints give them away',()=>{
 const j=job('iris-over-the-line'),s=make(j);assert.ok(validPlan(j.plan));assert.ok(s.path(s.state.agents[0],s.exit)?.length>25);assert.match(planCountdown(s.state),/SIN RASTRO · 7/);assert.equal(planObjective(s.state),'CRUZAD AL OTRO LADO');
 assert.doesNotMatch(JSON.stringify([planBriefing(s.state,'x'),contractRequirements(j),planResult(s.state,true)]),/edificio|Encerrona|pasarán a veros/);
 for(let i=0;i<8&&s.state.phase==='active';i++){s.state.agents.forEach(a=>{a.hp=a.maxHp??100;});turn(s);}assert.equal(s.state.plan.found,true);
 const t=make(j);calm(t);home(t);assert.equal(t.state.phase,'won');
});
test('the lab computer says whose locker it is, and a wrong one names an innocent',()=>{
 const j=job('cipher-the-mole'),s=make(j);assert.ok(validPlan(j.plan));calm(s);assert.equal(planObjective(s.state),'LA TAQUILLA DEL TOPO');assert.ok(act(s,'computer-biolab','computer'));assert.match(s.state.message,/taquilla del Almacén/);assert.deepEqual(planPlaces(s).map(p=>p.label),['SU TAQUILLA']);
 assert.ok(act(s,'locker-store'));home(s);assert.equal(s.state.phase,'won');assert.match(planResult(s.state,true)[1],/taquilla/);
 const w=make(j);calm(w);assert.ok(act(w,'locker-guard'));home(w);assert.ok(unmetContractRequirements(j,{...missionReport(w.state),success:true,clean:true,neutralized:0,dead:0}).includes('no era su taquilla'));
});
test('ten different nights, no two of the same kind',()=>{
 const ids=['rook-night-mail','mantis-wet-bales','iris-over-the-line','cipher-the-mole'];assert.equal(new Set(ids.map(i=>jobKind(job(i)))).size,4);
});
test('no briefing says «de el»',()=>{
 for(const j of SIDE_JOBS.filter(j=>j.plan))assert.doesNotMatch(JSON.stringify(planBriefing(make(j).state,'la salida')),/ de el /,j.id);
});
