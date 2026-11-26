import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
const SPACING=.6;
test('turns: cannot move onto a squadmate, its pending destination or a guard',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[v,e]=s.state.agents;s.state.guards=[];
 v.x=2.5;v.y=1.5;e.x=4.5;e.y=1.5;s.select(0);
 const p=s.previewMove(4.5,1.5);assert.equal(p.ok,false);assert.equal(p.reason,'crowded');assert.equal(p.obstacles[0].kind,'unit');assert.match(p.obstacles[0].action,/Echo/);
 assert.equal(s.previewMove(4.8,1.6).reason,'crowded');
 assert.equal(s.order(4.5,1.5),false);assert.equal(v.ap,6);assert.match(s.state.message,/ocupada por Echo/);
 assert.ok(s.previewMove(4.5,2.5).ok);
 e.route=[{x:e.x,y:e.y},{x:5.5,y:2.5}];assert.equal(s.previewMove(5.5,2.5).reason,'crowded');
 e.route=[];e.hp=0;assert.equal(s.previewMove(4.5,1.5).reason,'crowded');
});
test('realtime: a single order onto a squadmate lands on the nearest free spot',()=>{
 const s=makeSim(MAP),[v,e]=s.state.agents;s.state.guards=[];s.state.paused=false;
 v.x=2.5;v.y=1.5;e.x=5.5;e.y=1.5;s.select(0);assert.ok(s.order(5.5,1.5));
 for(let i=0;i<200&&v.route.length;i++)s.tick(.05);
 assert.ok(Math.hypot(v.x-e.x,v.y-e.y)>=SPACING-1e-6,JSON.stringify([v.x,v.y]));
 s.select(1);assert.ok(s.order(v.x,v.y));assert.ok(Math.hypot(e.route.at(-1).x-v.x,e.route.at(-1).y-v.y)>=SPACING-1e-6);
});
test('realtime team order never assigns two operatives the same spot',()=>{
 const s=makeSim(MAP),[v,e]=s.state.agents;s.state.guards=[];s.state.paused=false;s.select(-1);
 assert.ok(s.order(3.5,4.5));
 for(let i=0;i<300&&(v.route.length||e.route.length);i++)s.tick(.05);
 assert.ok(Math.hypot(v.x-e.x,v.y-e.y)>=SPACING-1e-6);
});
