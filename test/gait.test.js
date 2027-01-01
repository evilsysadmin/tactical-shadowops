import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {NOISE} from '../src/noise.js';
import {movementTilesPerAp} from '../src/turns.js';
import {motionCell} from '../src/crewMotion.js';
import {gaitOf} from '../src/gaitButton.js';
test('running goes further for the same AP and walking is heard from half as far',()=>{
 assert.ok(movementTilesPerAp(true)<movementTilesPerAp('walk')&&movementTilesPerAp('walk')<movementTilesPerAp(false));assert.ok(NOISE.walk<=NOISE.step/2);
});
test('changing pace is free, costs more AP on the way and makes smaller noise',()=>{
 const travel=walk=>{
  const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0];s.state.guards=[];const ap=a.ap;if(walk)assert.equal(s.toggleGait(),'walk');assert.equal(a.ap,ap);
  const goal=[[3,0],[0,3],[3,3],[4,0],[-3,0],[0,-3]].map(([x,y])=>[a.x+x,a.y+y]).find(([x,y])=>s.previewMove(x,y)?.ok);assert.ok(goal);
  const cost=s.previewMove(...goal).ap;s.order(...goal);const heard=[];for(let i=0;i<400;i++){s.tick(.05);for(const n of s.state.noises)if(n.kind==='step')heard.push(n.radius??n.r);}
  return {cost,heard:Math.max(...heard),gait:gaitOf([a])};
 };
 const run=travel(false),walk=travel(true);assert.equal(run.gait,'run');assert.equal(walk.gait,'walk');assert.ok(walk.cost>=run.cost);assert.ok(walk.heard<run.heard,JSON.stringify([run,walk]));
});
test('each pace has its own drawing',()=>{
 const pose={frame:'walkA'};assert.equal(motionCell(pose,.3).sheet,'run');assert.equal(motionCell(pose,.3,{walking:true}).sheet,'walk');assert.equal(motionCell({frame:'sneakA'},.3,{walking:true}).sheet,'sneak');
});
