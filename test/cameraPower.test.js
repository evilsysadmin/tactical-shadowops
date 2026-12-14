import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';

function setup(){
 const s=makeSim(MAP,{mode:'realtime',patrols:[],security:{
  sensors:[
   {id:'east',x:11.5,y:4.5,angle:0,sweep:0,period:1,range:4,arc:.42},
   {id:'west',x:2.5,y:4.5,angle:0,sweep:0,period:1,range:4,arc:.42}
  ],
  breakers:[{id:'east-power',x:6.5,y:11.6,zones:['office','archive']}]
 }});
 const [east,west]=s.state.security.sensors,[breaker]=s.state.security.breakers;
 Object.assign(s.state.agents[0],{x:12.5,y:4.5});
 Object.assign(s.state.agents[1],{x:1.5,y:1.5});
 s.state.paused=false;
 return {s,east,west,breaker,a:s.state.agents[0]};
}
test('a blackout suspends camera contacts only in affected zones and restoring power resumes them',()=>{
 const {s,east,west,breaker,a}=setup();
 assert.equal(s.cameraPowered(east),true);
 breaker.hacked=true;east.alerted=true;
 assert.equal(s.cameraPowered(east),false);
 assert.equal(s.cameraPowered(west),true);
 s.tick(.1);
 assert.equal(a.exposure,0);assert.equal(east.alerted,false);assert.equal(east.active,true);
 breaker.hacked=false;
 s.tick(.1);
 assert.equal(s.cameraPowered(east),true);assert.ok(a.exposure>0);assert.equal(east.alerted,true);
});
test('restoring electricity never repairs or un-hacks a camera',()=>{
 for(const destroyed of [false,true]){
  const {s,east,breaker,a}=setup();
  Object.assign(east,{active:false,destroyed});
  breaker.hacked=true;s.tick(.1);breaker.hacked=false;s.tick(.1);
  assert.equal(s.cameraPowered(east),true);
  assert.equal(east.active,false);assert.equal(east.destroyed,destroyed);
  assert.equal(a.exposure,0);
 }
});
