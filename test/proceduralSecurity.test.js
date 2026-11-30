import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityBlueprint} from '../src/proceduralFacility.js';
import {securedFacilityBlueprint,makeSecuredFacilityLevel} from '../src/proceduralSecurity.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[0,1,2,7,17,42,99,1234,4821,9999,0xffffffff];

test('secured variant preserves v1 geometry and places valid security devices',()=>{
 for(const seed of seeds){
  const raw=securedFacilityBlueprint(seed),base=facilityBlueprint(seed);
  assert.deepEqual(raw,securedFacilityBlueprint(seed));
  assert.deepEqual(raw.grid.map(r=>r.replaceAll('F','.')),base.grid.map(r=>r.replaceAll('F','.')));assert.notEqual(raw.id,base.id);assert.notEqual(raw.bestKey,base.bestKey);
  assert.equal(raw.furniture.length,base.furniture.length);
  for(const p of raw.furniture)assert.notEqual(raw.grid[p.y][p.x-1],'+');
  assert.deepEqual(base.security,{});
  const level=makeSecuredFacilityLevel(seed),sim=makeLevel(level,makeSim,{mode:'turns'});
  const sec=sim.state.security;
  assert.equal(sec.sensors.length,2);assert.equal(sec.locks.length,1);
  for(const d of [...sec.sensors,...sec.terminals,...sec.computers,...sec.alarms,...sec.breakers]){
   assert.equal(sim.cell(Math.floor(d.x),Math.floor(d.y)),'.');
   assert.equal(sim.geometry.blocked(d.x,d.y,'navigation'),false);
   assert.ok(sim.path(sim.exit,d)?.length);
  }
  const lock=sec.locks[0],closed=(x,y)=>x===lock.x&&y===lock.y;
  assert.equal(sim.doorAt(lock.x,lock.y).locked,true);
  assert.ok(sim.path(sim.state.agents[0],sim.objective,closed)?.length,'alternative route '+seed);
  assert.ok(sim.path(sim.objective,sim.exit,closed)?.length);
 }
});
test('terminal disables the generated cameras through the real simulation',()=>{
 const sim=makeLevel(makeSecuredFacilityLevel(42),makeSim,{mode:'turns'});
 const t=sim.state.security.terminals[0],a=sim.state.agents[0];
 a.x=t.x;a.y=t.y;
 const plan=sim.previewHack(0);assert.equal(plan.target,t.id);assert.equal(plan.ok,true);
 assert.equal(sim.hack(0),true);assert.ok(t.hacked);
 assert.ok(sim.state.security.sensors.every(s=>!s.active));
});
test('secured facilities keep the access room safe at initial deployment',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeSecuredFacilityLevel(seed),makeSim);
  sim.state.paused=false;
  for(let i=0;i<50;i++){sim.tick(.1);assert.ok(sim.state.agents.every(a=>a.exposure===0),'spawn exposure '+seed);}
 }
});
