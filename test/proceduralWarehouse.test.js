import test from 'node:test';
import assert from 'node:assert/strict';
import {warehouseBlueprint,makeWarehouseLevel} from '../src/proceduralWarehouse.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[0,1,2,7,17,42,99,4821,9999,0xffffffff];

test('warehouse geometry varies deterministically with open aisles and separate rooms',()=>{
 const layouts=new Set();
 for(const seed of seeds){
  const raw=warehouseBlueprint(seed);
  assert.deepEqual(raw,warehouseBlueprint(seed));layouts.add(raw.grid.join('\n'));
  assert.ok(raw.grid.length>=19&&raw.grid[0].length>=29);
  assert.equal(raw.rooms.length,4);assert.ok(raw.furniture.length>=14);
  assert.equal(raw.patrols.length,5);
 }
 assert.ok(layouts.size>=8);
 assert.throws(()=>warehouseBlueprint(-1),RangeError);
});
test('warehouse paths remain connected even with archive lock unavailable',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeWarehouseLevel(seed),makeSim,{mode:'turns'});
  const lock=sim.state.security.locks[0],closed=(x,y)=>x===lock.x&&y===lock.y;
  for(const a of sim.state.agents){
   assert.ok(sim.path(a,sim.objective,closed)?.length,'objective '+seed);
   assert.ok(sim.path(a,sim.state.intel,closed)?.length,'intel '+seed);
  }
  assert.ok(sim.path(sim.objective,sim.exit,closed)?.length);
  for(const loop of sim.level.patrols)for(let i=0;i<loop.length;i++){
   const [x,y]=loop[i],[nx,ny]=loop[(i+1)%loop.length];
   assert.ok(sim.geometry.clearTravel({x:x+.5,y:y+.5},{x:nx+.5,y:ny+.5}),'patrol '+seed);
  }
 }
});
test('warehouse deployment is protected and terminal disables the camera',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeWarehouseLevel(seed),makeSim);
  sim.state.paused=false;
  for(let i=0;i<50;i++){sim.tick(.1);assert.ok(sim.state.agents.every(a=>a.exposure===0),'spawn '+seed);}
 }
 const sim=makeLevel(makeWarehouseLevel(42),makeSim,{mode:'turns'});
 const t=sim.state.security.terminals[0],a=sim.state.agents[0];a.x=t.x;a.y=t.y;
 assert.equal(sim.previewHack(0)?.target,t.id);assert.ok(sim.hack(0));assert.equal(sim.state.security.sensors[0].active,false);
});
