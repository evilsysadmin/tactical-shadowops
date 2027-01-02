import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleTerrain,exploredTerrain,rememberTerrain,terrainShade,knownPlanPoint} from '../src/explorationMemory.js';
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

test('plan navigation respects explored cells, hidden terrain and letterbox gutters',()=>{
 const {sim,door}=fixture(),rect={left:10,top:20,width:500,height:500};
 // Actual 5:3 image is centered vertically: y=120..420, 100 px per tile.
 assert.deepEqual(knownPlanPoint(sim,rect,160,270),{x:1.5,y:1.5});
 assert.equal(knownPlanPoint(sim,rect,360,270),null);
 assert.equal(knownPlanPoint(sim,rect,160,40),null);
 assert.equal(knownPlanPoint(sim,rect,510,270),null);
 door.open=true;rememberTerrain(sim);door.open=false;
 const saved=sim.state.exploredTiles;assert.deepEqual(knownPlanPoint(sim,rect,360,270),{x:3.5,y:1.5});
 assert.equal(knownPlanPoint(sim,rect,260,170),null);assert.equal(sim.state.exploredTiles,saved);
});
test('plan navigation handles horizontal letterbox and bad bounds',()=>{
 const {sim}=fixture(),rect={left:0,top:0,width:900,height:300};
 assert.equal(knownPlanPoint(sim,rect,100,150),null);
 assert.deepEqual(knownPlanPoint(sim,rect,350,150),{x:1.5,y:1.5});
 assert.equal(knownPlanPoint(sim,{...rect,width:0},350,150),null);
});
test('the shade fades between floors, stops at walls and knows the near side of a shelf',async()=>{
 const {terrainMap,SHADE_CELL:R}=await import('../src/explorationMemory.js'),rows=['#####','#...#','#####'],sim={w:5,h:3,cell:(x,y)=>rows[y][x],opaque:(x,y)=>x===2};
 const map=terrainMap(sim,{visible:new Set([6]),explored:new Set([6])},.5),at=(x,y)=>map.alpha[Math.floor(y*R)*map.width+Math.floor(x*R)];
 assert.equal(at(1.5,1.5),0);assert.equal(at(2.4,1.5),0,'the shelf is as known as the floor in front of it');assert.ok(at(3.9,1.5)>130);assert.ok(at(3.1,1.5)>at(2.6,1.5)&&at(3.1,1.5)<at(3.6,1.5));
 assert.equal(at(1.5,.2),0);assert.ok(at(3.5,.8)>60,'the front of a wall is as dark as its floor');assert.equal(at(3.5,.1),0);
});
