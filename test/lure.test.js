import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {NOISE,LURES_PER_OPERATIVE,LURE_RANGE} from '../src/noise.js';
import {AP_COST} from '../src/turns.js';
// Vega in the access room; one patrolling guard east of her, out of sight lines.
function setup(mode='turns'){
 const s=makeSim(MAP,{mode}),g={...s.state.guards[0],x:7,y:1.5,angle:0,mode:'patrol',route:[],engaged:false,hp:100};
 s.state.guards=[g];const a=s.state.agents[0];a.x=2.5;a.y=1.5;a.crouch=true;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;s.select(0);s.state.paused=false;return {s,g,a};
}
test('a thrown lure makes noise where it lands and draws guards there',()=>{
 const {s,g,a}=setup();assert.equal(a.lures,LURES_PER_OPERATIVE);
 const plan=s.previewLure(0,5,1.5);assert.equal(plan.ok,true);assert.equal(plan.ap,AP_COST.lure);
 assert.ok(s.throwLure(0,5,1.5));assert.equal(a.lures,LURES_PER_OPERATIVE-1);assert.equal(a.ap,a.apMax-AP_COST.lure);assert.equal(a.record.lures,1);
 const noise=s.state.noises.find(n=>n.kind==='lure');assert.ok(noise);assert.deepEqual([noise.x,noise.y,noise.radius],[5,1.5,NOISE.lure]);
 assert.equal(g.mode,'investigate');assert.deepEqual(g.lastSeen,{x:5,y:1.5});assert.equal(s.state.compromised,false);
});
test('lures need line of sight, range, stock and AP',()=>{
 const {s,a}=setup();
 assert.equal(s.previewLure(0,2.5+LURE_RANGE+.5,1.5).reason,'range');
 assert.equal(s.previewLure(0,2.5,7.5).ok,false);
 a.ap=0;assert.equal(s.previewLure(0,4,1.5).reason,'budget');a.ap=a.apMax;
 a.lures=0;assert.equal(s.previewLure(0,4,1.5).reason,'empty');assert.equal(s.throwLure(0,4,1.5),false);
});
test('lures work instantly in real time',()=>{
 const {s,g,a}=setup('realtime');const ap=a.ap;assert.ok(s.throwLure(0,5,1.5));assert.equal(a.ap,ap);assert.equal(g.mode,'investigate');
});
