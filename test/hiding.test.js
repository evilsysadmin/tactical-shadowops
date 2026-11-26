import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {AP_COST} from '../src/turns.js';
// Black Envelope's tall archive cabinet sits at tile (13,10); (12.5,10.5) is beside it.
const SPOT={x:13.5,y:10.5},BESIDE={x:12.4,y:10.5};
function setup(mode='realtime'){
 const s=makeSim(MAP,{mode}),a=s.state.agents[0];
 Object.assign(a,BESIDE);s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;s.select(0);s.state.paused=false;
 const base=s.state.guards[0];return {s,a,base};
}
test('every tall cabinet is a hiding spot, in every scenario',async()=>{
 const {FURNITURE}=await import('../src/furniture.js'),{makeWarehouse}=await import('../src/warehouse.js'),{makeLab}=await import('../src/lab.js');
 const s=makeSim(MAP);assert.equal(s.state.hideSpots.length,FURNITURE.filter(p=>p.frame==='cabinet').length);
 assert.ok(s.state.hideSpots.some(h=>h.x===SPOT.x&&h.y===SPOT.y&&h.occupant==null&&h.body==null));
 for(const sim of [s,makeWarehouse(),makeLab()])assert.ok(sim.state.hideSpots.length>=4,'at least four hiding spots');
});
test('a hidden operative is invisible to a guard looking straight at it, until it moves',()=>{
 const {s,a,base}=setup();
 const g={...base,x:a.x,y:a.y-2,angle:Math.PI/2,mode:'patrol',route:[],hp:100,engaged:false};s.state.guards=[g];
 a.crouch=false;assert.equal(s.sees(g,a),true,'visible before hiding');
 const plan=s.previewHide(0);assert.equal(plan.ok,true);assert.equal(plan.action,'enter');
 assert.ok(s.hide(0));assert.equal(a.hidden,0);assert.equal(s.state.hideSpots[0].occupant,0);assert.equal(s.sees(g,a),false);
 assert.equal(s.previewHide(1)?.reason,'none','the other operative is not beside it');
 assert.equal(s.previewHide(0).action,'exit');
 assert.ok(s.order(11.5,10.5));s.tick(.05);assert.equal(a.hidden,null,'moving leaves the cabinet');assert.equal(s.state.hideSpots[0].occupant,null);
});
test('a dragged body stowed in a cabinet is never found',()=>{
 const {s,a,base}=setup();
 const victim={...base,x:a.x-.5,y:a.y,hp:0,mode:'down',route:[],downSpot:{x:a.x-.5,y:a.y}};
 const watcher={...base,x:a.x,y:a.y-3,angle:-Math.PI/2,mode:'patrol',route:[],hp:100,engaged:false};
 s.state.guards=[victim,watcher];
 assert.ok(s.drag(0));assert.equal(s.previewHide(0).action,'stash');assert.ok(s.hide(0));
 assert.equal(a.dragging,null);assert.equal(victim.stashed,true);assert.equal(s.state.hideSpots[0].body,0);assert.equal(s.state.bodiesStashed,1);
 assert.deepEqual([victim.x,victim.y],[SPOT.x,SPOT.y]);
 Object.assign(watcher,{x:SPOT.x,y:SPOT.y-2.2,angle:Math.PI/2});s.tick(.05);
 assert.equal(victim.discovered,undefined);assert.equal(s.state.bodiesFound,0);
 assert.equal(s.previewDrag(0).reason,'none','a stowed body cannot be grabbed again');
 assert.equal(s.previewHide(0).reason,'none','a cabinet with a body is full');
});
test('hiding costs AP in turns; leaving is free',()=>{
 const {s,a}=setup('turns');assert.ok(s.hide(0));assert.equal(a.ap,a.apMax-AP_COST.hide);
 assert.ok(s.hide(0));assert.equal(a.hidden,null);assert.equal(a.ap,a.apMax-AP_COST.hide);
});
test('sensors ignore a hidden operative',async()=>{
 const {sensorSees}=await import('../src/security.js');
 const {s,a}=setup();const sensor={id:'t',x:a.x-1.5,y:a.y,angle:0,sweep:0,period:6,range:3,arc:.5,active:true,alerted:false};
 s.state.security.sensors=[sensor];s.state.guards=[];
 assert.equal(sensorSees(sensor,a,s.state.time,s.sight),true);
 assert.ok(s.hide(0));s.tick(.05);assert.equal(sensor.alerted,false);assert.equal(s.state.warningEvents,0);
});
