import test from 'node:test';
import assert from 'node:assert/strict';
import {labBlueprint,makeLabLevel} from '../src/proceduralLab.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[...Array.from({length:16},(_,i)=>i),42,4821,9999,0xffffffff];

test('laboratory topology is reproducible and varies across seeds',()=>{
 const layouts=new Set();
 for(const seed of seeds){
  const raw=labBlueprint(seed);
  assert.deepEqual(raw,labBlueprint(seed));layouts.add(raw.grid.join('\n'));
  assert.ok(raw.grid.length>=23&&raw.grid[0].length>=30);
  assert.equal(raw.rooms.length,5);assert.equal(raw.patrols.length,5);
  assert.ok(raw.zones.some(z=>z.kind==='cleanroom'));
 }
 assert.ok(layouts.size>=12);
 assert.throws(()=>labBlueprint(-1),RangeError);
});
test('both operatives can reach objective and intel without using the locked door',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeLabLevel(seed),makeSim,{mode:'turns'});
  const lock=sim.state.security.locks[0],closed=(x,y)=>x===lock.x&&y===lock.y;
  for(const a of sim.state.agents){
   assert.ok(sim.path(a,sim.objective,closed)?.length,'objective '+seed);
   assert.ok(sim.path(a,sim.state.intel,closed)?.length,'intel '+seed);
  }
  assert.ok(sim.path(sim.objective,sim.exit,closed)?.length);
  for(const d of [...sim.state.security.sensors,...sim.state.security.terminals,...sim.state.security.computers,...sim.state.security.alarms,...sim.state.security.breakers,...sim.state.vents[0].ends]){
   assert.equal(sim.cell(Math.floor(d.x),Math.floor(d.y)),'.');
   assert.ok(sim.path(sim.exit,d,closed)?.length);
  }
  for(const loop of sim.level.patrols)for(let i=0;i<loop.length;i++){
   const [x,y]=loop[i],[nx,ny]=loop[(i+1)%loop.length];
   assert.ok(sim.geometry.clearTravel({x:x+.5,y:y+.5},{x:nx+.5,y:ny+.5}),'patrol '+seed);
  }
 }
});
test('laboratory deployment has initial grace and its ventilation works in the simulation',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeLabLevel(seed),makeSim);
  sim.state.paused=false;
  for(let i=0;i<50;i++){sim.tick(.1);assert.ok(sim.state.agents.every(a=>a.exposure===0),'spawn '+seed);}
 }
 const sim=makeLevel(makeLabLevel(42),makeSim,{mode:'turns'}),a=sim.state.agents[0],[start,end]=sim.state.vents[0].ends;
 Object.assign(a,{x:start.x,y:start.y});
 assert.ok(sim.previewVent(0).ok);assert.ok(sim.crawl(0));assert.equal(a.x,end.x);assert.equal(a.y,end.y);
});
