import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';

function setup(mode){
 const map=Array.from({length:10},(_,y)=>y===0||y===9?'############':'#..........#');
 const sim=makeSim(map,{mode,objectiveTile:{x:10,y:8},patrols:[[[4,1],[4,2]]]});
 const [a,b]=sim.state.agents,[g]=sim.state.guards;sim.state.combatRollSeed=11848;
 Object.assign(a,{x:2.5,y:1.5});
 Object.assign(b,{x:9.5,y:7.5});
 Object.assign(g,{x:4.5,y:1.5,angle:Math.PI});
 const smoke=()=>sim.state.smokes.push({x:3.5,y:1.5,r:.5,left:mode==='turns'?3:20,noticed:true});
 return {sim,a,g,smoke};
}

test('realtime attack cannot acquire or continue firing through smoke',()=>{
 const {sim,a,g,smoke}=setup('realtime');
 assert.ok(sim.attack(0));
 smoke();
 assert.equal(sim.attack(0),false);
 sim.state.paused=false;
 sim.tick(.1);
 assert.equal(sim.state.playerShots,0);
 assert.equal(g.hp,100);
});

test('engaged enemies lose a target behind smoke in both modes',()=>{
 for(const mode of ['turns','realtime']){
  const {sim,a,g,smoke}=setup(mode);
  Object.assign(g,{engaged:true,mode:'combat',lastSeen:{x:a.x,y:a.y}});
  smoke();
  if(mode==='turns')assert.ok(sim.endTurn());
  else sim.state.paused=false;
  sim.tick(.1);
  assert.equal(sim.state.shots.filter(s=>s.hostile).length,0,mode);
  assert.equal(a.hp,100,mode);
  assert.equal(g.engaged,false,mode);
 }
});

test('overwatch holds its shot when the target is behind smoke',()=>{
 const {sim,a,g,smoke}=setup('turns');
 assert.ok(sim.toggleOverwatch());
 smoke();
 assert.ok(sim.endTurn());
 sim.tick(.1);
 assert.equal(sim.state.playerShots,0);
 assert.equal(g.hp,100);
 assert.equal(a.overwatch,true);
});

test('overwatch still fires against a visible target without smoke',()=>{
 const {sim,g}=setup('turns');
 assert.ok(sim.toggleOverwatch());
 assert.ok(sim.endTurn());
 sim.tick(.1);
 assert.equal(sim.state.playerShots,1);
 assert.ok(g.hp<100);
});
