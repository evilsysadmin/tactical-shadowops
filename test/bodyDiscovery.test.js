import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {BODY_SEARCH} from '../src/noise.js';
// Vega takes down the guard at (6,1.5); a second guard further east looks back at it.
function setup({watching=true,hackAlarms=false}={}){
 const s=makeSim(MAP,{mode:'realtime'}),base=s.state.guards[0];
 const victim={...base,x:6,y:1.5,angle:0,mode:'patrol',route:[],engaged:false,hp:100};
 const watcher={...base,x:8.6,y:1.5,angle:watching?Math.PI:0,mode:'patrol',route:[],engaged:false,hp:100};
 s.state.guards=[victim,watcher];const a=s.state.agents[0];a.x=5.2;a.y=1.5;a.crouch=true;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;
 if(hackAlarms)for(const p of s.state.security.alarms)p.hacked=true;
 s.select(0);s.state.paused=false;return {s,victim,watcher,a};
}
// Keep the watcher on its post so only discovery can change its mind.
const step=(s,watcher,n=6)=>{const post={x:watcher.x,y:watcher.y,angle:watcher.angle};for(let i=0;i<n;i++){if(watcher.mode==='patrol')Object.assign(watcher,post,{route:[]});s.tick(.05);}};
test('a guard that sees a downed colleague searches the body and raises the general alarm',()=>{
 const {s,victim,watcher,a}=setup();assert.ok(s.state.security.alarms.length>0);assert.ok(s.sight(watcher,victim));
 assert.ok(s.takedown(0));a.x=2.5;a.y=4.5;step(s,watcher);
 assert.equal(victim.discovered,true);assert.equal(s.state.bodiesFound,1);assert.equal(s.state.lockdown,true);
 assert.equal(watcher.mode,'investigate');assert.deepEqual(watcher.lastSeen,{x:victim.x,y:victim.y});
 assert.equal(s.state.compromised,false);
});
test('with the alarm panels hacked a discovered body only draws a local search',()=>{
 const {s,victim,watcher,a}=setup({hackAlarms:true});assert.ok(s.takedown(0));a.x=2.5;a.y=4.5;step(s,watcher);
 assert.equal(victim.discovered,true);assert.equal(s.state.lockdown,false);assert.equal(watcher.mode,'investigate');assert.ok(watcher.searchTime>BODY_SEARCH-1);
 // The same body is not reported twice.
 step(s,watcher,20);assert.equal(s.state.bodiesFound,1);
});
test('a body out of view stays hidden',()=>{
 const {s,victim,watcher,a}=setup({watching:false});assert.ok(s.takedown(0));a.x=2.5;a.y=4.5;step(s,watcher);
 assert.notEqual(victim.discovered,true);assert.equal(s.state.bodiesFound,0);assert.equal(s.state.lockdown,false);
});
