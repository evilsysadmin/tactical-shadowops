import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityBlueprint,makeFacilityLevel} from '../src/proceduralFacility.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[0,1,2,3,7,17,42,99,1234,4821,9999,0xffffffff];

test('facility seeds reproduce topology and vary actual building geometry',()=>{
 const layouts=new Set(),sizes=new Set();
 for(const seed of seeds){
  const a=facilityBlueprint(seed);
  assert.deepEqual(a,facilityBlueprint(seed));
  layouts.add(a.grid.join('\n'));sizes.add(a.grid[0].length+'x'+a.grid.length);
  assert.ok(a.grid.length>=17&&a.grid[0].length>=26);
  assert.equal(a.rooms.length,6);
  assert.equal(a.patrols.length,5);
  assert.equal(a.grid.flatMap(r=>[...r]).filter(c=>c==='+').length,8);
 }
 assert.ok(layouts.size>=10);assert.ok(sizes.size>1);
 for(const bad of [-1,1.5,NaN,'42',0x100000000])assert.throws(()=>facilityBlueprint(bad),RangeError);
});
test('generated facilities parse and connect both operatives, all rooms, intel and extraction',()=>{
 for(const seed of seeds){
  const level=makeFacilityLevel(seed),sim=makeLevel(level,makeSim,{mode:'turns'});
  assert.equal(sim.scenario,level.id);
  for(const a of sim.state.agents){
   assert.equal(sim.geometry.blocked(a.x,a.y,'navigation'),false);
   assert.ok(sim.path(a,sim.objective)?.length,'objective seed '+seed);
   assert.ok(sim.path(a,sim.state.intel)?.length,'intel seed '+seed);
   assert.ok(sim.path(a,sim.exit)?.length,'extraction seed '+seed);
  }
  assert.ok(sim.path(sim.objective,sim.exit)?.length);
  for(const loop of level.patrols)for(let i=0;i<loop.length;i++){
   const [x,y]=loop[i],[nx,ny]=loop[(i+1)%loop.length];
   assert.ok(sim.geometry.clearTravel({x:x+.5,y:y+.5},{x:nx+.5,y:ny+.5}),'patrol seed '+seed);
   assert.ok(sim.path(sim.exit,{x:x+.5,y:y+.5})?.length);
  }
 }
});
test('deployment starts behind a closed access door without immediate exposure',()=>{
 for(const seed of seeds){
  const sim=makeLevel(makeFacilityLevel(seed),makeSim);
  sim.state.paused=false;
  for(let i=0;i<50;i++){
   sim.tick(.1);
   assert.ok(sim.state.agents.every(a=>a.exposure===0),'spawn exposure seed '+seed);
  }
 }
});
