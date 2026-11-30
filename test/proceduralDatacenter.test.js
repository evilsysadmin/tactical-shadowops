import test from 'node:test';
import assert from 'node:assert/strict';
import {datacenterBlueprint,makeDatacenterLevel} from '../src/proceduralDatacenter.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[...Array.from({length:16},(_,i)=>i),42,4821,9999,0xffffffff];

test('dual server halls are deterministic and offer variable geometry',()=>{
 const layouts=new Set();
 for(const seed of seeds){
  const raw=datacenterBlueprint(seed);
  assert.deepEqual(raw,datacenterBlueprint(seed));layouts.add(raw.grid.join('\n'));
  assert.ok(raw.grid.length>=23&&raw.grid[0].length>=32);
  assert.equal(raw.zones.filter(z=>z.kind==='datacenter').length,2);
  assert.equal(raw.patrols.length,5);assert.ok(raw.furniture.filter(f=>f.frame==='server').length>=18);
 }
 assert.ok(layouts.size>=12);
 assert.throws(()=>datacenterBlueprint(-1),RangeError);
});
test('datacenter paths, devices and patrols stay accessible with locked entrance unavailable',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeDatacenterLevel(seed),makeSim,{mode:'turns'});
  const lock=sim.state.security.locks[0],closed=(x,y)=>x===lock.x&&y===lock.y;
  for(const a of sim.state.agents){
   assert.ok(sim.path(a,sim.objective,closed)?.length,'objective '+seed);
   assert.ok(sim.path(a,sim.state.intel,closed)?.length,'intel '+seed);
  }
  assert.ok(sim.path(sim.objective,sim.exit,closed)?.length);
  for(const d of [...sim.state.security.sensors,...sim.state.security.terminals,...sim.state.security.computers,...sim.state.security.alarms,...sim.state.security.breakers]){
   assert.equal(sim.cell(Math.floor(d.x),Math.floor(d.y)),'.');
   assert.ok(sim.path(sim.exit,d,closed)?.length);
  }
  for(const loop of sim.level.patrols)for(let i=0;i<loop.length;i++){
   const [x,y]=loop[i],[nx,ny]=loop[(i+1)%loop.length];
   assert.ok(sim.geometry.clearTravel({x:x+.5,y:y+.5},{x:nx+.5,y:ny+.5}),'patrol '+seed);
  }
 }
});
test('deployment is protected and the control terminal disables all three sensors',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeDatacenterLevel(seed),makeSim);
  sim.state.paused=false;
  for(let i=0;i<50;i++){sim.tick(.1);assert.ok(sim.state.agents.every(a=>a.exposure===0),'spawn '+seed);}
 }
 const sim=makeLevel(makeDatacenterLevel(42),makeSim,{mode:'turns'}),t=sim.state.security.terminals[0],a=sim.state.agents[0];
 Object.assign(a,{x:t.x,y:t.y});assert.equal(sim.previewHack(0)?.target,t.id);assert.ok(sim.hack(0));assert.ok(sim.state.security.sensors.every(s=>!s.active));
});
