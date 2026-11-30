import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
const map=['####################','#..................#','#..................#','#..................#','#..................#','####################'];
function setup(mode){
 const s=makeSim(map,{mode,objectiveTile:{x:18,y:1},exitTile:{x:1,y:1},patrols:[[[2,3],[3,3]]],security:{}});
 const g=s.state.guards[0];Object.assign(g,{angle:0,mode:'investigate',searchTime:1,lastSeen:{x:12.5,y:3.5}});
 g.route=s.path(g,g.lastSeen);assert.ok(g.route.length);s.state.paused=false;
 for(const [i,a] of s.state.agents.entries())Object.assign(a,{x:1.5+i,y:1.5,crouch:true});
 return {s,g};
}
function step(s){if(s.state.mode==='turns'&&s.state.turn.stage==='player')assert.ok(s.endTurn());s.tick(.05);}
test('investigators reach a distant known location before spending their search time in both modes',()=>{
 for(const mode of ['realtime','turns']){
  const {s,g}=setup(mode);
  for(let i=0;i<60;i++)step(s);
  assert.equal(g.mode,'investigate');assert.equal(g.searchTime,1);assert.ok(g.x>2.5&&g.x<12.5);
  for(let i=0;i<600&&g.route.length;i++)step(s);
  assert.ok(Math.hypot(g.x-12.5,g.y-3.5)<.01,mode);
  assert.equal(g.mode,'investigate');assert.equal(g.searchTime,1);
  for(let i=0;i<100&&g.mode==='investigate';i++)step(s);
  assert.equal(g.mode,'patrol');assert.equal(g.lastSeen,null);
 }
});
