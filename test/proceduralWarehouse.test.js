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

test('rack islands get painted storage bays that stay around their racks',async()=>{
 const {warehouseBlueprint,makeWarehouseLevel}=await import('../src/proceduralWarehouse.js');
 const {storageBayPaint}=await import('../src/interior.js');
 const blueprint=warehouseBlueprint(42),level=makeWarehouseLevel(42);
 const crates=blueprint.furniture.filter(p=>p.frame==='crate');
 assert.equal(level.interior.bays.length*3,crates.length,'one bay per three-crate island');
 for(const bay of level.interior.bays){
  for(let dy=0;dy<bay.h;dy++)assert.ok(crates.some(p=>p.x===bay.x&&p.y===bay.y+dy),'every bay tile holds a rack');
  const S=48,pad=S*.16;
  for(const {rect:[x,y,w,h]} of storageBayPaint(bay,S)){
   assert.ok(x>=bay.x*S-pad-1e-9&&y>=bay.y*S-pad-1e-9&&x+w<=(bay.x+bay.w)*S+pad+1e-9&&y+h<=(bay.y+bay.h)*S+pad+1e-9);
  }
 }
});
