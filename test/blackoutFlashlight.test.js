import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {SIGHT} from '../src/noise.js';

function setup(){
 const s=makeSim(MAP,{mode:'turns'});
 const g=s.state.guards[1],a=s.state.agents[0],b=s.state.security.breakers[0];
 Object.assign(g,{x:12.5,y:4.5,angle:0});
 Object.assign(a,{x:16.3,y:4.5,crouch:true});
 b.hacked=true;
 return {s,g,a,b};
}
test('a dark-zone guard detects crouching operatives at full range only within its narrow beam',()=>{
 const {s,g,a}=setup();
 assert.equal(s.lightAt(a.x,a.y),0);
 assert.equal(s.detectRange(a),SIGHT.crouch);
 assert.ok(s.guardFlashlight(g));
 assert.equal(s.detectRange(a,g),SIGHT.stand);
 assert.equal(s.sees(g,a),true);
 g.angle=.4;
 assert.equal(s.detectRange(a,g),SIGHT.crouch);
 assert.equal(s.sees(g,a),false);
});
test('smoke and walls stop flashlight detection',()=>{
 const {s,g,a}=setup();
 s.state.smokes.push({x:14.4,y:4.5,r:.5});
 assert.equal(s.detectRange(a,g),SIGHT.crouch);
 assert.equal(s.sees(g,a),false);
 s.state.smokes=[];
 Object.assign(g,{x:11.5,y:2.5,angle:Math.PI});
 Object.assign(a,{x:8,y:2.5});
 assert.equal(s.sees(g,a),false);
});
test('power restoration and incapacitation turn off the beam',()=>{
 const {s,g,b}=setup();
 assert.ok(s.guardFlashlight(g));
 b.hacked=false;
 assert.equal(s.guardFlashlight(g),null);
 b.hacked=true;g.hp=0;
 assert.equal(s.guardFlashlight(g),null);
});
