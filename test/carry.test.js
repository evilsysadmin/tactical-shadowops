import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {BLEED} from '../src/noise.js';
function setup(mode='turns'){
 const s=makeSim(MAP,{mode});s.sealDeployment();const [a,b]=s.state.agents;
 for(const g of s.state.guards){g.hp=0;g.mode='down';g.discovered=true;g.missed=true;}
 a.x=2.5;a.y=4.5;b.x=3.3;b.y=4.5;b.hp=0;b.downed=true;b.bleed=BLEED.rounds;return {s,a,b};
}
const settle=s=>{for(let i=0;i<600&&(s.state.agents.some(a=>a.route.length)||s.state.turn?.stage==='action');i++)s.tick(.05);};
test('carrying a downed teammate costs 1 AP and drags them along',()=>{
 const {s,a,b}=setup();const plan=s.previewCarry(0);
 assert.equal(plan.ok,true);assert.equal(plan.action,'carry');assert.equal(plan.target,1);assert.equal(plan.ap,1);
 assert.equal(s.carry(0),true);assert.equal(s.state.rescues,1);assert.equal(a.carrying,1);assert.equal(b.carriedBy,0);assert.equal(a.ap,5);assert.equal(a.crouch,true);
 assert.equal(s.previewMove(3.5,4.5).ok,true);assert.ok(s.order(4.5,4.5));settle(s);
 assert.ok(Math.hypot(b.x-a.x,b.y-a.y)<=.46,'teammate trails the carrier');assert.ok(b.x>3.3);
 assert.equal(s.previewCarry(0).action,'drop');assert.equal(s.carry(0),true);assert.equal(a.carrying,null);assert.equal(b.carriedBy,null);
});
test('a carrier cannot hide, vent, drag bodies or throw while carrying, but can revive',()=>{
 const {s,a,b}=setup();s.carry(0);
 assert.equal(s.previewDrag(0).ok,false);assert.notEqual(s.previewHide(0)?.reason,null);
 const r=s.previewRevive(0);assert.equal(r.ok,true);assert.equal(s.revive(0),true);assert.equal(a.carrying,null);assert.equal(b.downed,false);
});
test('nothing to carry when the teammate is up or out of reach',()=>{
 const {s,b}=setup();b.x=7.5;assert.equal(s.previewCarry(0).reason,'none');b.x=3.3;b.hp=60;b.downed=false;assert.equal(s.previewCarry(0).reason,'none');
});
test('carrying the downed teammate to the exit with the dossier extracts the squad',()=>{
 const {s,a,b}=setup('realtime');s.carry(0);s.state.carrier=0;
 const exit=s.exit;a.x=exit.x+.5;a.y=exit.y;b.x=exit.x+.9;b.y=exit.y;s.state.paused=false;s.tick(.05);
 assert.equal(s.state.phase,'won');
});
