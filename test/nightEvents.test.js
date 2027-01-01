import test from 'node:test';
import assert from 'node:assert/strict';
import {NIGHT_CHANCE,NIGHT_IDS,SMOKE_ROUNDS,STORM_HUSH,advanceNight,nightHush,nightTonight,plantNight} from '../src/nightEvents.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {scenarioById} from '../src/scenarios.js';
const make=(scenario='warehouse-v1',plan)=>scenarioById(scenario).make({mode:'turns',encounterTier:'private',encounterSeed:7,...(plan?{plan}:{})});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
// The crew waits out of sight while the night goes on.
const away=s=>s.state.agents.forEach(a=>{a.hidden=0;});
const happen=(id,scenario)=>{const s=make(scenario);away(s);assert.ok(plantNight(s.state,[{id,round:2}]));const before=s.state.guards.map(g=>({points:g.points,x:g.x,y:g.y}));pass(s);return {s,before};};
test('a job deals the same night every time, and quiet nights still exist',()=>{
 const job=SIDE_JOBS[0];assert.deepEqual(nightTonight(job,2),[]);assert.deepEqual(nightTonight(null,9),[]);
 const seen=new Set();let busy=0,all=0;
 for(const j of SIDE_JOBS)for(let run=3;run<40;run++){const t=nightTonight(j,run);assert.deepEqual(t,nightTonight(j,run));all++;if(t.length)busy++;assert.equal(new Set(t.map(e=>e.id)).size,t.length);for(const e of t){seen.add(e.id);assert.ok(e.round>=3&&e.round<13);}}
 assert.equal(seen.size,NIGHT_IDS.length);assert.ok(Math.abs(busy/all*100-NIGHT_CHANCE)<6,String(busy/all));
});
test('rain hides noise while it lasts and no longer',()=>{
 const {s}=happen('storm');assert.equal(nightHush(s.state),STORM_HUSH);assert.ok(s.state.events.some(e=>e.msg.startsWith('Rompe a llover')));
 for(let i=0;i<6;i++)pass(s);assert.equal(nightHush(s.state),1);assert.ok(s.state.events.some(e=>e.msg.startsWith('Deja de llover')));
});
test('a change of shift swaps two rounds, and nobody is lost',()=>{
 const {s,before}=happen('relief'),moved=s.state.guards.filter((g,i)=>g.points!==before[i].points);assert.equal(moved.length,2);
 const same=list=>list.map(p=>JSON.stringify(p)).sort();assert.deepEqual(same(s.state.guards.map(g=>g.points)),same(before.map(b=>b.points)));
});
test('the smoker stands at the way out, then goes back to his round',()=>{
 const {s,before}=happen('smoke'),i=s.state.night[0].guard;assert.deepEqual(s.state.guards[i].points,[[Math.floor(s.exit.x),Math.floor(s.exit.y)]]);
 for(let n=0;n<SMOKE_ROUNDS;n++)pass(s);assert.deepEqual(s.state.guards[i].points,before[i].points);assert.equal(s.state.guards[i].posts,undefined);
});
test('a guard asleep sees nobody until something wakes him',()=>{
 const {s}=happen('doze'),g=s.state.guards.find(o=>o.dozing),a=s.state.agents[0];assert.ok(g);const spot={x:g.x,y:g.y};
 pass(s);assert.deepEqual({x:g.x,y:g.y},spot,'he does not walk in his sleep');
 const ahead=[2,3].map(d=>({x:g.x+Math.cos(g.angle)*d,y:g.y+Math.sin(g.angle)*d})).find(p=>s.geometry.sight(g,p));
 if(ahead){a.hidden=null;Object.assign(a,ahead);assert.equal(s.currentWatch()[0].guards,s.state.guards.filter(o=>o!==g&&s.sees(o,a)).length);a.hidden=0;}
 g.alerted=true;pass(s);assert.equal(g.dozing,undefined);
});
test('the one in charge visits every post, and a power cut comes back',()=>{
 const {s}=happen('inspection');assert.ok(s.state.guards.some(g=>g.points.length>=3&&s.state.events.some(e=>e.msg.includes('pasa revista'))));
 const cut=SIDE_JOBS.map(j=>j.scenario).find(id=>{const t=make(id);return !t.state.powerEvent&&(t.level?.zones??[]).some(z=>z.kind==='office');});
 const {s:dark}=happen('blackout',cut);assert.equal(dark.state.powerEvent.endRound-dark.state.powerEvent.startRound,3);assert.equal(dark.state.events.filter(e=>e.msg.startsWith('Se va la luz')).length,1);
});
test('whoever is dead, fighting or the reason for the job is left alone, and a save keeps the night',()=>{
 const hunt=SIDE_JOBS.find(j=>j.plan?.kind==='hunt'),s=make(hunt.scenario,hunt.plan),mark=s.state.guards[hunt.plan.guard],points=mark.points;
 for(const id of ['relief','smoke','doze','inspection']){s.state.night=[{id,round:1}];advanceNight(s.state,{exit:s.exit,reach:()=>true,zones:[]});assert.equal(mark.points,points,id);assert.ok(!mark.dozing);}
 const q=make();for(const g of q.state.guards)g.hp=0;for(const id of ['relief','smoke','doze','inspection']){q.state.night=[{id,round:1}];assert.deepEqual(advanceNight(q.state,{exit:q.exit,reach:()=>true,zones:[]}),[]);}
 const {s:saved}=happen('storm'),snap=JSON.parse(JSON.stringify(saved.snapshot())),back=make();assert.ok(back.restore(snap));assert.equal(nightHush(back.state),STORM_HUSH);
 const siege={mode:'turns',siege:{}};assert.equal(plantNight(siege,[{id:'storm',round:2}]),false);assert.equal(siege.night,undefined);
});
