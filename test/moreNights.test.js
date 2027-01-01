import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS,jobKind} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
import {missionReport} from '../src/report.js';
import {planBriefing,planCountdown,planDone,planObjective,planPlaces,planResult,validPlan} from '../src/missionPlan.js';
import {contractFulfilled,contractRequirements} from '../src/mercenaryContractRequirements.js';
import {activePowerEvent} from '../src/ambientEvent.js';
import {keepLastNight,lastNight,pressStory,readEditions} from '../src/lastNight.js';
const job=id=>SIDE_JOBS.find(j=>j.id===id),six=['mantis-old-brakes','iris-four-numbers','iris-party','cipher-dark-bank','rook-not-alone','cipher-long-walk'].map(job);
const make=(j,seed=7)=>scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:'private',encounterSeed:seed});
const at=(a,p)=>Object.assign(a,{x:p.x,y:p.y,route:[]});
const settle=s=>{for(let i=0;i<20&&s.state.phase==='active';i++){s.tick(.05);if(s.state.turn.stage==='player')break;}};
const calm=(s,keep=-1)=>s.state.guards.forEach((g,i)=>{if(i===keep)return;g.hp=0;g.mode='down';g.discovered=true;g.missed=true;});
const act=(s,id)=>{const a=s.state.agents[0];at(a,s.state.security.charges.find(c=>c.id===id));a.ap=a.apMax;const ok=s.hack(0,{kind:'charge',target:id});settle(s);return ok;};
const turn=s=>{s.endTurn();for(let i=0;i<900&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const home=s=>{s.state.agents.forEach((a,i)=>at(a,{x:s.exit.x+i*.6,y:s.exit.y}));turn(s);};
const again=(j,s)=>{const t=make(j);assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));return t;};
test('six nights, six kinds, every spot within reach and nothing given away in the briefing',()=>{
 assert.equal(new Set(six.map(jobKind)).size,6);
 for(const j of six){assert.ok(j&&validPlan(j.plan));const s=make(j);for(const c of s.state.security.charges??[])assert.ok(s.path(s.exit,c)?.length,j.id+' '+c.id);assert.ok(contractRequirements(j).length);assert.ok(planObjective(s.state));assert.ok(planPlaces(s).length);assert.doesNotMatch(JSON.stringify(planBriefing(s.state,'x'))+contractRequirements(j),/inspector/);}
});
test('the old safe wants four numbers, and remembers how far the ear has got',()=>{
 const j=job('iris-four-numbers');let s=make(j);calm(s);assert.ok(act(s,'old-safe'));assert.ok(act(s,'old-safe'));assert.equal(planDone(s.state),false);s=again(j,s);
 assert.ok(act(s,'old-safe'));assert.equal(planDone(s.state),false);assert.ok(act(s,'old-safe'));assert.equal(planDone(s.state),true);home(s);assert.equal(s.state.phase,'won');
});
test('guests go in dressed, and the car is found at the bottom of the hill days later',()=>{
 assert.ok(make(job('iris-party')).state.agents.every(a=>a.disguised));assert.ok(!make(job('iris-four-numbers')).state.agents.some(a=>a.disguised));
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},j=job('mantis-old-brakes'),quiet={success:true,ghost:true,clean:true,plan:'errand',deed:'accident'};
 keepLastNight(store,lastNight(quiet,{scenario:j.scenario,job:j,run:3}));keepLastNight(store,lastNight({success:true,ghost:true,clean:true},{scenario:'lab-v1',run:4}));
 assert.match(pressStory(readEditions(store,4)[0]).briefs[0],/frenos|volante/);
});
test('the whole bank is dark until the light comes back and shuts the boxes',()=>{
 const j=job('cipher-dark-bank'),s=make(j);assert.ok(activePowerEvent(s.state));assert.match(planCountdown(s.state),/LUZ EN 12/);calm(s);
 for(let i=0;i<12&&s.state.phase==='active';i++)turn(s);assert.equal(s.state.phase,'failed');assert.equal(activePowerEvent(s.state),null);
 const t=make(j);calm(t);for(const c of j.plan.charges)assert.ok(act(t,c.id));home(t);assert.equal(t.state.phase,'won');
});
test('the other crew really walks to its loot; beaten to two, or stopped, it loses',()=>{
 const j=job('rook-not-alone'),g=j.plan.guard,s=make(j);calm(s,g);at(s.state.agents[0],s.exit);
 let n=0;while(s.state.phase==='active'&&n++<16)turn(s);assert.equal(s.state.phase,'failed');assert.equal(s.state.security.charges.filter(c=>c.lost).length,2);assert.ok(n>4&&n<16,'rounds '+n);assert.match(planResult(s.state,false)[1],/2 para ellos/);
 const t=make(j);calm(t);assert.ok(act(t,'loot-archive'));assert.ok(act(t,'loot-store'));assert.ok(planDone(t.state));home(t);assert.equal(t.state.phase,'won');assert.ok(contractFulfilled(j,{...missionReport(t.state),success:true}));
});
test('the Notary is followed at a distance, and never forgives a second look',()=>{
 const j=job('cipher-long-walk'),follow=(away,rounds=30)=>{const s=make(j);calm(s,0);const g=s.state.guards[0];let n=0;
  while(s.state.phase==='active'&&!planDone(s.state)&&n++<rounds){const spots=[];for(let y=1;y<s.h-1;y++)for(let x=1;x<s.w-1;x++)if(s.cell(x,y)==='.'&&s.path(s.exit,{x:x+.5,y:y+.5})?.length)spots.push({x:x+.5,y:y+.5});
   const back={x:g.x-Math.cos(g.angle??0)*away,y:g.y-Math.sin(g.angle??0)*away};spots.sort((a,b)=>Math.hypot(a.x-back.x,a.y-back.y)-Math.hypot(b.x-back.x,b.y-back.y));at(s.state.agents[0],spots[0]);turn(s);}
  return s;};
 const lostHim=make(j);calm(lostHim,0);for(let i=0;i<30&&lostHim.state.phase==='active';i++)turn(lostHim);assert.equal(lostHim.state.phase,'failed');assert.ok(lostHim.state.turn.round>4,'round '+lostHim.state.turn.round);
 const good=follow(6);assert.ok(planDone(good.state),good.state.message+' '+JSON.stringify(good.state.plan));home(good);assert.equal(good.state.phase,'won');assert.equal(planResult(good.state,true)[1],'un inspector de policía');
 const hurt=make(j);hurt.state.guards[0].hp=0;turn(hurt);assert.equal(hurt.state.phase,'failed');
});
