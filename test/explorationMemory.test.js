import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleTerrain,exploredTerrain,rememberTerrain,terrainShade} from '../src/explorationMemory.js';
import {makeGeometry} from '../src/geometry.js';
function fixture(){
 const doors=new Map([['2,1',{x:2,y:1,open:false}]]);
 const geom=makeGeometry(5,3,[{x:2,y:0,w:1,h:1,kind:'wall'},{x:2,y:2,w:1,h:1,kind:'wall'}],doors);
 const state={agents:[{x:1.5,y:1.5,hp:100}],guards:[{x:3.5,y:1.5,hp:100}]};
 return {sim:{w:5,h:3,state,cell:(x,y)=>x===2&&y!==1?'#':'.',sight:geom.sight,smokeBlocks:()=>false},door:doors.get('2,1')};
}
test('closed doors hide terrain; opening and retreating preserves explored cells only',()=>{
 const {sim,door}=fixture(),target=8;
 let m=rememberTerrain(sim);assert.equal(terrainShade(target,m),.56);assert.ok(!m.explored.has(target));
 door.open=true;m=rememberTerrain(sim);assert.equal(terrainShade(target,m),0);
 door.open=false;m=rememberTerrain(sim);assert.equal(terrainShade(target,m),.24);
 assert.ok(sim.state.exploredTiles.includes(target));assert.equal(sim.state.guards[0].x,3.5);
 const saved=JSON.parse(JSON.stringify(sim.state));sim.state=saved;
 assert.equal(terrainShade(target,rememberTerrain(sim)),.24);
});
test('smoke and incapacitated or hidden agents do not reveal terrain',()=>{
 const {sim,door}=fixture();door.open=true;sim.smokeBlocks=()=>true;
 assert.ok(!visibleTerrain(sim).has(8));assert.ok(visibleTerrain(sim).has(6));
 sim.state.agents[0].downed=true;assert.equal(visibleTerrain(sim).size,0);
 sim.state.agents[0].downed=false;sim.state.agents[0].hidden=0;assert.equal(visibleTerrain(sim).size,0);
});
test('legacy saves and malformed memory are normalized; camera and guard moves cannot discover cells',()=>{
 const {sim}=fixture();assert.equal(exploredTerrain(sim).size,0);
 sim.state.exploredTiles=[-1,99,6,6,'7'];const m=rememberTerrain(sim);
 const first=sim.state.exploredTiles;assert.ok(first.every(n=>Number.isSafeInteger(n)&&n>=0&&n<15));
 sim.state.guards[0].x=4.5;sim.camera={x:4,y:1};
 assert.deepEqual(rememberTerrain(sim),m);assert.equal(sim.state.exploredTiles,first);
});
