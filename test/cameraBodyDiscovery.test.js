import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {sensorSeesBody} from '../src/security.js';
const map=['##########','#........#','#........#','#........#','#........#','#........#','##########'];
function setup(mode='realtime'){
 const camera={id:'camera',x:6.5,y:3.5,angle:0,sweep:0,period:4,arc:.4,range:3};
 const s=makeSim(map,{mode,objectiveTile:{x:8,y:1},exitTile:{x:1,y:1},patrols:[[[8,3]],[[6,5]]],security:{sensors:[camera],alarms:[{id:'alarm',x:1.5,y:1.5}]}});
 const [body,watcher]=s.state.guards;Object.assign(body,{hp:0,discovered:false});Object.assign(watcher,{angle:Math.PI/2,route:[]});
 s.state.paused=false;
 return {s,body,watcher,camera:s.state.security.sensors[0]};
}
test('camera discovers bodies once, raises general alarm, not operative exposure',()=>{
 for(const mode of ['realtime','turns']){
  const {s,body,camera}=setup(mode);
  s.state.security.sensors.push({...camera,id:'second'});
  if(mode==='turns')assert.ok(s.endTurn());
  s.tick(.05);
  assert.equal(body.discovered,true);assert.equal(s.state.bodiesFound,1);assert.equal(s.state.lockdown,true);
  assert.equal(s.state.lockdownEvents,1);assert.equal(s.state.compromised,false);
  s.tick(.05);assert.equal(s.state.bodiesFound,1);assert.equal(s.state.lockdownEvents,1);
 }
});
test('disabled alarm panel prevents global alarm but nearby guard investigates camera discovery',()=>{
 const {s,body,watcher}=setup();s.state.security.alarms[0].hacked=true;s.tick(.05);
 assert.equal(body.discovered,true);assert.equal(s.state.lockdown,false);
 assert.equal(watcher.mode,'investigate');assert.deepEqual(watcher.lastSeen,{x:body.x,y:body.y});
});
test('disabled cameras, stashed bodies, smoke and out-of-cone bodies do not trigger discovery',()=>{
 for(const kind of ['disabled','stashed','smoke','angle']){
  const {s,body,camera}=setup();
  if(kind==='disabled')camera.active=false;
  if(kind==='stashed')body.stashed=true;
  if(kind==='smoke')s.state.smokes=[{x:7.5,y:3.5,r:.6,left:5}];
  if(kind==='angle')camera.angle=Math.PI;
  s.tick(.05);assert.equal(s.state.bodiesFound,0,kind);
 }
 const {body,camera}=setup();
 assert.equal(sensorSeesBody(camera,body,0,()=>false),false);
 assert.equal(sensorSeesBody(camera,{...body,x:20},0,()=>true),false);
});
