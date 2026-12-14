import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';

function setup(){
 const s=makeSim(MAP,{mode:'realtime',patrols:[[[5,4]]],security:{
  sensors:[{id:'camera',x:7.5,y:4.5,angle:0,sweep:0,period:1,range:4,arc:.42}],
  breakers:[{id:'power',x:6.5,y:11.6,zones:['concrete']}]
 }});
 const g=s.state.guards[0],camera=s.state.security.sensors[0];
 s.state.paused=false;
 return {s,g,camera};
}
const reports=s=>s.state.events.filter(e=>e.msg.includes('descubre una cámara destruida')).length;
test('patrol investigates visible destroyed camera once and remembers it across restore',()=>{
 const {s,g,camera}=setup();
 Object.assign(camera,{active:false,destroyed:true});
 s.tick(.1);
 assert.equal(g.mode,'investigate');assert.deepEqual(g.lastSeen,{x:camera.x,y:camera.y});
 assert.ok(g.route.length);assert.equal(camera.damageNoticed,true);assert.equal(reports(s),1);
 const saved=s.snapshot();assert.ok(s.restore(saved));s.state.paused=false;
 Object.assign(g,{mode:'patrol',route:[],angle:0});
 s.tick(.1);assert.equal(reports(s),1);assert.equal(g.mode,'patrol');
});
test('hack, inhibition and power loss are not physical damage',()=>{
 for(const change of ['hack','jam','blackout']){
  const {s,g,camera}=setup();
  if(change==='hack')camera.active=false;
  if(change==='jam')camera.jamRounds=3;
  if(change==='blackout')s.state.security.breakers[0].hacked=true;
  s.tick(.1);
  assert.equal(g.mode,'patrol',change);assert.equal(reports(s),0,change);
 }
});
test('camera damage does not divert a busy guard or reveal itself behind the guard',()=>{
 for(const busy of [true,false]){
  const {s,g,camera}=setup();Object.assign(camera,{active:false,destroyed:true});
  if(busy)Object.assign(g,{mode:'investigate',lastSeen:{x:g.x,y:g.y},route:[],searchTime:6});
  else g.angle=Math.PI;
  s.tick(.1);
  assert.equal(reports(s),0);assert.notEqual(camera.damageNoticed,true);
  if(busy)assert.deepEqual(g.lastSeen,{x:5.5,y:4.5});
 }
});
