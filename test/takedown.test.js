import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {NOISE,TAKEDOWN_RANGE} from '../src/noise.js';
import {AP_COST} from '../src/turns.js';
// One guard at (6,1.5); the operative stands just behind it (guard faces +x).
function setup(mode='turns',{angle=0,gx=6,ax=5.2}={}){
 const s=makeSim(MAP,{mode}),g={...s.state.guards[0],x:gx,y:1.5,angle,mode:'patrol',route:[],engaged:false,hp:100};
 const far={...s.state.guards[1],x:16,y:10,angle:0,mode:'patrol',route:[],engaged:false,hp:100};
 s.state.guards=[g,far];const a=s.state.agents[0];a.x=ax;a.y=1.5;a.crouch=true;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;s.select(0);s.state.paused=false;
 return {s,g,a,far};
}
test('an unaware guard can be taken down silently from behind',()=>{
 const {s,g,a,far}=setup();const plan=s.previewTakedown(0);
 assert.equal(plan.ok,true);assert.equal(plan.ap,AP_COST.takedown);assert.equal(plan.guard,0);
 assert.ok(s.takedown(0));assert.equal(g.hp,0);assert.equal(g.mode,'down');
 assert.equal(a.ap,a.apMax-AP_COST.takedown);assert.equal(a.record.neutralizations,1);assert.equal(a.record.takedowns,1);
 assert.equal(s.state.compromised,false);assert.equal(s.state.playerShots,0);assert.equal(s.state.neutralized,1);
 // A faint scuffle: distant guards do not hear it.
 const noise=s.state.noises.find(n=>n.kind==='takedown');assert.ok(noise);assert.equal(noise.radius,NOISE.takedown);
 assert.equal(far.mode,'patrol');assert.ok(NOISE.takedown<NOISE.step);
 assert.equal(s.previewTakedown(0).reason,'none');
});
test('no takedown when the guard sees you, is alert, out of reach or AP is short',()=>{
 const facing=setup('turns',{angle:Math.PI});assert.equal(facing.s.previewTakedown(0).reason,'aware');assert.equal(facing.s.takedown(0),false);assert.equal(facing.g.hp,100);
 const alert=setup();alert.g.mode='combat';alert.g.engaged=true;assert.equal(alert.s.previewTakedown(0).reason,'aware');
 const far=setup('turns',{ax:6-TAKEDOWN_RANGE-.4});assert.equal(far.s.previewTakedown(0).reason,'none');
 const tired=setup();tired.a.ap=AP_COST.takedown-1;assert.equal(tired.s.previewTakedown(0).reason,'budget');
});
test('takedowns also work in real time without spending AP',()=>{
 const {s,g,a}=setup('realtime');const plan=s.previewTakedown(0);assert.equal(plan.ok,true);assert.equal(plan.ap,0);
 const ap=a.ap;assert.ok(s.takedown(0));assert.equal(g.hp,0);assert.equal(a.ap,ap);
 for(let i=0;i<40;i++)s.tick(.05);assert.equal(g.hp,0);assert.equal(g.mode,'down');
});
