import test from 'node:test';import assert from 'node:assert/strict';import {MAP,makeSim} from '../src/sim.js';
const setup=()=>makeSim(MAP,{mode:'turns'});
test('preview is read-only and commits identical route and AP',()=>{const s=setup(),a=s.state.agents[0],before=JSON.stringify(s.state),p=s.previewMove(4,1.5);assert.ok(p.ok);assert.equal(p.ap,1);assert.equal(JSON.stringify(s.state),before);assert.ok(s.order(4,1.5));assert.deepEqual(a.route,p.route);assert.equal(a.ap,p.available-p.ap);assert.equal(s.previewMove(5,1.5),null);});
test('preview identifies insufficient AP and blocked destinations without spending',()=>{const s=setup(),a=s.state.agents[0];a.ap=1;const before=JSON.stringify(s.state);assert.equal(s.previewMove(8.5,1.5).reason,'budget');assert.equal(s.previewMove(0.5,0.5).reason,'blocked');assert.equal(JSON.stringify(s.state),before);assert.equal(s.order(8.5,1.5),false);assert.equal(a.ap,1);});
test('preview includes door charges, stance and individual AP',()=>{const s=setup(),a=s.state.agents[0];Object.assign(a,{x:9.5,y:4.5});let p=s.previewMove(11.5,4.5);assert.equal(p.doors,1);assert.equal(p.ap,3);s.toggleCrouch();p=s.previewMove(11.5,4.5);assert.equal(p.ap,3);assert.equal(p.available,5);assert.ok(s.interactDoor(10,4));p=s.previewMove(11.5,4.5);assert.equal(p.doors,0);assert.equal(p.ap,2);s.select(1);assert.equal(s.previewMove(4.5,2.5).available,6);});
test('realtime does not expose AP preview and enemy phase cannot preview',()=>{assert.equal(makeSim(MAP).previewMove(4,1.5),null);const s=setup();assert.ok(s.endTurn());assert.equal(s.previewMove(4,1.5),null);});

test('partial move is explicit, read-only and commits only the affordable route',()=>{
 const s=setup(),a=s.state.agents[0];a.ap=1;const before=JSON.stringify(s.state);
 const full=s.previewMove(8.5,1.5),p=s.previewMove(8.5,1.5,true);
 assert.equal(full.reason,'budget');assert.equal(p.partial,true);assert.ok(p.ok);assert.equal(p.ap,1);
 assert.ok(p.distance>1.4&&p.distance<=1.500001);assert.ok(p.destination.x<8.5);assert.equal(JSON.stringify(s.state),before);
 assert.ok(s.order(8.5,1.5,false,true));assert.deepEqual(a.route,p.route);assert.equal(a.ap,0);
});
test('partial routes respect posture, door costs and unavailable destinations',()=>{
 const s=setup(),a=s.state.agents[0];Object.assign(a,{x:9.5,y:4.5,ap:1});
 const full=s.previewMove(11.5,4.5);assert.equal(full.reason,'budget');
 const p=s.previewMove(11.5,4.5,true);
 if(p.ok){assert.ok(p.partial);assert.equal(p.doors,0);assert.ok(p.destination.x<10);assert.ok(p.ap<=a.ap);}
 a.ap=0;assert.equal(s.previewMove(11.5,4.5,true).ok,false);
 a.ap=1;assert.equal(s.previewMove(.5,.5,true).reason,'blocked');
 Object.assign(a,{x:2.5,y:1.5,crouch:true});const sneak=s.previewMove(8.5,1.5,true);assert.ok(sneak.ok);assert.ok(sneak.distance>.9&&sneak.distance<=1.000001);
});
