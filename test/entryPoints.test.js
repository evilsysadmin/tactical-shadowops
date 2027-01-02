import test from 'node:test';
import assert from 'node:assert/strict';
import {ENTRY_APART,ENTRY_RULES,NO_ROOF,ROOF_AP,ROOF_RULE,chooseEntry,entriesAllowed,entryOf,entryPoints,entryWord} from '../src/entryPoints.js';
import {briefingRouteEstimate} from '../src/briefingView.js';
import {LEVELS} from '../src/levels.js';
import {scenarioById} from '../src/scenarios.js';
const load=id=>{const scenario=scenarioById(id);return {scenario,sim:scenario.make({mode:'turns'})};};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),loose=ENTRY_RULES.at(-1);
test('every ordinary plan has another way in, fair and never behind a lock',()=>{
 let places=0;
 for(const {id} of LEVELS){
  const {scenario,sim}=load(id),all=entryPoints(sim,scenario.rooms),list=all.filter(e=>!e.roof);if(!entriesAllowed(sim)){assert.equal(list.length,0,id);continue;}
  places++;assert.ok(list.length>=1&&list.length<=2,id);assert.deepEqual(all,entryPoints(load(id).sim,scenario.rooms),'the same every time');
  for(const e of list){
   assert.ok(e.room,id);assert.ok(sim.path(sim.exit,e)?.length,id+' connects');assert.ok(dist(e,sim.objective)>=loose.objective,id);
   for(const p of e.spots){assert.ok(sim.clearTravel(p,p),id);assert.ok(sim.state.guards.every(g=>g.outside||dist(g,p)>=loose.guard),id);}
   assert.ok(dist(...e.spots)>=.9);
   for(const l of sim.state.security.locks){const d=sim.doorAt(l.x,l.y);assert.ok(d);}
  }
  if(list.length===2)assert.ok(dist(...list)>=ENTRY_APART);
 }
 assert.ok(places>=12);
});
test('choosing moves the crew and nothing else; the way out stays; the front door puts everything back',()=>{
 const {scenario,sim}=load('bank-v1'),[e]=entryPoints(sim,scenario.rooms),before=JSON.stringify(sim.snapshot()),front=briefingRouteEstimate(sim).steps,exit={...sim.exit};
 assert.equal(chooseEntry(sim,'nowhere',scenario.rooms),false);assert.ok(chooseEntry(sim,e.id,scenario.rooms));assert.equal(entryOf(sim).id,e.id);
 assert.deepEqual(sim.state.agents.map(a=>({x:a.x,y:a.y})),e.spots.map(p=>({...p})));assert.deepEqual({...sim.exit},exit);assert.notEqual(briefingRouteEstimate(sim).steps,front);
 assert.ok(chooseEntry(sim,null,scenario.rooms));assert.equal(entryOf(sim),null);assert.equal(JSON.stringify(sim.snapshot()),before);
});
test('once the night begins the way in is settled, and special nights begin where they begin',()=>{
 const {scenario,sim}=load('bank-v1'),[e]=entryPoints(sim,scenario.rooms);sim.sealDeployment();assert.equal(chooseEntry(sim,e.id,scenario.rooms),false);
 const other=load('bank-v1').sim;for(const key of ['plan','raid','siege','rescue','eliminateAll']){other.state[key]={};assert.equal(entriesAllowed(other),false,key);other.state[key]=null;}assert.ok(entriesAllowed(other));
 assert.equal(entryWord({scenario:'coast-road-v1'}),'Campo a través');assert.equal(entryWord(sim),'Ventana');
});
test('a skylight drops them next to the job and far from the way out, where there is a roof',()=>{
 let roofs=0;
 for(const {id} of LEVELS){
  const {scenario,sim}=load(id),list=entryPoints(sim,scenario.rooms),e=list.find(o=>o.roof);if(!e)continue;
  roofs++;assert.ok(!NO_ROOF.has(id),id);assert.equal(list.filter(o=>o.roof).length,1);assert.ok(dist(e,sim.exit)>=ROOF_RULE.home-1.5,id);assert.ok(sim.path(sim.exit,e)?.length,id);assert.ok(list.every(o=>o===e||sim.path(o,sim.objective).length>sim.path(e,sim.objective).length-2),id);
  for(const p of e.spots){assert.ok(sim.clearTravel(p,p),id);assert.ok(sim.state.guards.every(g=>g.outside||dist(g,p)>=ROOF_RULE.guard),id);assert.equal(sim.openAt(Math.floor(p.x),Math.floor(p.y)),false,id);}
 }
 assert.ok(roofs>=6,String(roofs));
});
test('the glass is heard once, the rope costs part of the first round, and a window costs nothing',()=>{
 const {scenario,sim}=load('warehouse-v1'),list=entryPoints(sim,scenario.rooms),roof=list.find(e=>e.roof),side=list.find(e=>!e.roof),full=sim.state.agents[0].ap;
 assert.ok(chooseEntry(sim,roof.id,scenario.rooms));assert.ok(chooseEntry(sim,side.id,scenario.rooms));assert.equal(sim.state.roof,undefined);assert.ok(chooseEntry(sim,roof.id,scenario.rooms));
 const before=sim.state.noiseCount;sim.sealDeployment();assert.equal(sim.state.noiseCount,before+1);assert.equal(sim.state.agents[0].ap,full-ROOF_AP);
 const copy=load('warehouse-v1').sim;assert.equal(copy.restore(sim.snapshot()),true);copy.sealDeployment();assert.equal(copy.state.noiseCount,before+1);assert.equal(copy.state.compromised,false);
});
