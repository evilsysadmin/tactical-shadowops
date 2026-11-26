import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
// Black Envelope's archive cabinet at tile (13,10); (12.4,10.5) is beside it.
const SPOT={x:13.5,y:10.5},BESIDE={x:12.4,y:10.5};
function setup(guardAt,angle){
 const s=makeSim(MAP),a=s.state.agents[0];Object.assign(a,BESIDE);
 s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;s.select(0);s.state.paused=false;
 const g={...s.state.guards[0],...guardAt,angle,mode:'patrol',route:[],hp:100,engaged:false,points:[[Math.floor(guardAt.x),Math.floor(guardAt.y)]],index:0};
 s.state.guards=[g];return {s,a,g};
}
const run=(s,seconds,stop=()=>false)=>{for(let i=0;i<seconds*20&&!stop();i++)s.tick(.05);};
test('a guard that sees you get in walks over and opens the cabinet',()=>{
 const {s,a,g}=setup({x:12.5,y:8.2},Math.PI/2);a.crouch=false;
 assert.equal(s.sees(g,a),true);assert.ok(s.hide(0));
 assert.equal(s.state.hideSpots.find(h=>h.x===SPOT.x&&h.y===SPOT.y).burnedBy,0);assert.equal(g.mode,'investigate');
 assert.match(s.state.message,/te han visto/);
 run(s,8,()=>a.hidden==null);
 assert.equal(a.hidden,null,'pulled out');assert.equal(g.mode,'suspect');assert.match(s.state.events.map(e=>e.msg).join('|'),/abre el archivador/);
});
test('an unseen operative is found only if a guard searches within two tiles of the cabinet',()=>{
 for(const [target,found] of [[{x:11.5,y:10.5},true],[{x:16.5,y:7.5},false]]){
  const {s,a,g}=setup({x:16.5,y:8.5},Math.PI);
  g.mode='patrol';assert.equal(s.sees(g,a),false);assert.ok(s.hide(0));
  Object.assign(g,{mode:'investigate',searchTime:6,lastSeen:target,route:s.path(g,target)||[]});
  run(s,10,()=>a.hidden==null);
  assert.equal(a.hidden==null,found,(found?'searched near':'searched far from')+' the cabinet');
 }
});
test('a body stowed near where it fell is found by the radio searcher; one stowed far is not',()=>{
 for(const [fell,found] of [[{x:12.5,y:11.5},true],[{x:17.5,y:7.5},false]]){
  const {s,a,g}=setup({x:16.5,y:3.5},Math.PI/2);
  const body={...g,x:a.x-.5,y:a.y,hp:0,mode:'down',route:[],downSpot:fell};s.state.guards=[g,body];
  assert.ok(s.drag(0));assert.ok(s.hide(0));const h=s.state.hideSpots.find(h=>h.body===1);assert.ok(h);
  Object.assign(a,{x:1.5,y:4.5});
  Object.assign(g,{mode:'investigate',searchTime:12,lastSeen:{...fell},route:s.path(g,fell)||[]});
  run(s,14,()=>body.discovered);
  assert.equal(!!body.discovered,found);
 }
});
