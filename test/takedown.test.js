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
const settle=s=>{for(let i=0;i<200&&s.state.turn.stage!=='player';i++)s.tick(.05);};
test('a rival further away can be reached and taken down in one order',()=>{
 const {s,g,a}=setup('turns',{ax:3.5});const plan=s.previewStrike(0);
 assert.equal(plan.ok,true);assert.ok(plan.moveAp>0);assert.equal(plan.ap,plan.moveAp+AP_COST.takedown);
 assert.equal(s.previewTakedown(0).reason,'none');assert.ok(s.strike(0));assert.equal(g.hp,100,'it walks first');
 settle(s);assert.equal(g.hp,0);assert.equal(a.ap,a.apMax-plan.ap);assert.equal(a.record.takedowns,1);assert.equal('strike' in a,false);
 assert.equal(s.state.compromised,false);assert.equal(s.state.playerShots,0);
});
test('the price matches walking and striking by hand',()=>{
 const one=setup('turns',{ax:3.5}),two=setup('turns',{ax:3.5}),plan=one.s.previewStrike(0);
 assert.ok(two.s.order(plan.spot.x,plan.spot.y));settle(two.s);assert.ok(two.s.takedown(0));
 one.s.strike(0);settle(one.s);assert.equal(one.a.ap,two.a.ap);assert.equal(two.g.hp,0);
});
test('the approach never ends in view, and says why it is not possible',()=>{
 const facing=setup('turns',{ax:3.5,angle:Math.PI}),plan=facing.s.previewStrike(0);
 assert.ok(plan.ok);assert.ok(facing.s.strike(0));settle(facing.s);assert.equal(facing.g.hp,0,'it ends outside the cone');
 const poor=setup('turns',{ax:3.5});poor.a.ap=AP_COST.takedown;assert.equal(poor.s.previewStrike(0).reason,'budget');assert.equal(poor.s.strike(0),false);assert.equal(poor.a.ap,AP_COST.takedown);
 const alert=setup('turns',{ax:3.5});alert.g.mode='combat';alert.g.engaged=true;assert.equal(alert.s.previewStrike(0).reason,'aware');
 const near=setup();assert.equal(near.s.previewStrike(0).moveAp,0);assert.ok(near.s.strike(0));assert.equal(near.g.hp,0);
 assert.equal(setup('realtime').s.previewStrike(0),null);
});
test('it is cancelled without spending the takedown if the rival reacts on the way',()=>{
 const {s,g,a}=setup('turns',{ax:3.5}),plan=s.previewStrike(0);s.strike(0);s.tick(.05);g.mode='combat';g.engaged=true;settle(s);
 assert.equal(g.hp,100);assert.equal(a.ap,a.apMax-plan.moveAp);assert.match(s.state.message,/derribo cancelado/);
});
test('a mission saved during the walk still ends in the takedown',()=>{
 const {s,g}=setup('turns',{ax:3.5});s.strike(0);s.tick(.05);const saved=JSON.parse(JSON.stringify(s.snapshot()));
 settle(s);assert.equal(g.hp,0);assert.ok(s.restore(saved));settle(s);assert.equal(s.state.guards[0].hp,0);
});
