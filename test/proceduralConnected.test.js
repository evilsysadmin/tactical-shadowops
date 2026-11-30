import test from 'node:test';
import assert from 'node:assert/strict';
import {connectedFacilityBlueprint,makeConnectedFacilityLevel} from '../src/proceduralConnected.js';
import {securedFacilityBlueprint} from '../src/proceduralSecurity.js';
import {makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const seeds=[...Array.from({length:32},(_,i)=>i),42,4821,9999,0xffffffff];
test('connected v3 adds a coherent passage and ventilation route without changing v2 identities',()=>{
 const layouts=new Set(),sources=new Set();
 for(const seed of seeds){
  const old=securedFacilityBlueprint(seed),raw=connectedFacilityBlueprint(seed);
  assert.deepEqual(raw,connectedFacilityBlueprint(seed));assert.notEqual(raw.id,old.id);assert.notEqual(raw.bestKey,old.bestKey);
  let changes=0;for(let y=0;y<raw.grid.length;y++)for(let x=0;x<raw.grid[y].length;x++)if(raw.grid[y][x]!==old.grid[y][x]){
   changes++;assert.equal(old.grid[y][x],'#');assert.equal(raw.grid[y][x],'+');assert.equal(raw.grid[y][x-1],'.');assert.equal(raw.grid[y][x+1],'.');
  }
  assert.equal(changes,1);assert.equal(raw.vents.length,1);layouts.add(raw.grid.join('\n'));sources.add(raw.vents[0].rooms[0]);
  assert.deepEqual(raw.security,old.security);
  const sim=makeLevel(makeConnectedFacilityLevel(seed),makeSim,{mode:'turns'});
  const lock=sim.state.security.locks[0],closed=(x,y)=>x===lock.x&&y===lock.y;
  assert.ok(sim.path(sim.exit,sim.objective,closed)?.length,'objective seed '+seed);
  for(const end of sim.state.vents[0].ends){
   assert.equal(sim.geometry.blocked(end.x,end.y,'navigation'),false);
   assert.ok(sim.path(sim.exit,end)?.length);
  }
  assert.equal(sim.state.vents[0].ends[1].room,raw.objectiveRoom);
 }
 assert.equal(sources.size,2);assert.ok(layouts.size>30);
});
test('new ventilation route is usable by the real turn-based simulation',()=>{
 const sim=makeLevel(makeConnectedFacilityLevel(42),makeSim,{mode:'turns'}),a=sim.state.agents[0],[start,end]=sim.state.vents[0].ends;
 Object.assign(a,{x:start.x,y:start.y});const before=a.ap;
 assert.ok(sim.previewVent(0).ok);assert.ok(sim.crawl(0));assert.equal(a.x,end.x);assert.equal(a.y,end.y);assert.equal(sim.state.ventCrawls,1);assert.ok(a.ap<before);
});
