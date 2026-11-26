import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeOperation} from '../src/operation.js';
import {makeLab} from '../src/lab.js';
const at=(a,x,y)=>{a.x=x;a.y=y;};
test('computers sit on clear, reachable floor in both scenarios',()=>{
 for(const s of [makeSim(MAP),makeLab()])for(const c of s.state.security.computers){
  assert.equal(s.geometry.blocked(c.x,c.y,'navigation'),false);
  assert.ok(s.path(s.state.agents[0],{x:Math.floor(c.x)+.5,y:Math.floor(c.y)+.5})?.length);
 }
});
test('hacking a computer reveals patrol routes once and trains Inteligencia',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],c=s.state.security.computers[0];
 at(a,c.x-.8,c.y);const p=s.previewHack(0);assert.ok(p.ok);assert.equal(p.kind,'computer');
 assert.equal(s.state.security.patrolsRevealed,false);assert.ok(s.hack(0));
 assert.ok(s.state.security.patrolsRevealed);assert.ok(c.hacked);assert.equal(a.record.hacks,1);
 assert.equal(s.previewHack(0).reason,'none');
});
test('locked clean-room door blocks operative routes and manual opening until hacked',()=>{
 const s=makeLab({mode:'turns'}),a=s.state.agents[0],door=s.doorAt(15,3);
 assert.ok(door.locked);s.state.guards=[];
 at(a,14.5,3.5);a.ap=6;
 const before=s.previewMove(16.5,3.5);assert.equal(before.ok,false);assert.equal(before.reason,'locked');assert.equal(before.obstacles[0].kind,'lock');assert.equal(before.obstacles[0].ap,3);assert.deepEqual(before.route.at(-1),{x:15.5,y:3.5});
 assert.equal(s.interactDoor(15,3),false);assert.match(s.state.message,/Cerradura/);
 const plan=s.previewHack(0);assert.ok(plan.ok);assert.equal(plan.kind,'lock');
 assert.ok(s.hack(0));assert.equal(door.locked,false);
 for(let i=0;i<5;i++)s.tick(.1);a.ap=6;
 assert.ok(s.previewMove(16.5,3.5).ok);
});
test('guards keep keycard access through locked doors; realtime lock hack channels',()=>{
 const s=makeLab();const g=s.state.guards[0];assert.ok(s.path({x:14.5,y:3.5},{x:16.5,y:3.5})?.length);
 const r=makeLab(),a=r.state.agents[0];r.state.guards=[];at(a,14.5,3.5);
 assert.ok(r.hack(0));r.state.paused=false;let t=0;while(a.hack&&t<6){r.tick(.05);t+=.05;}
 assert.equal(r.doorAt(15,3).locked,false);assert.ok(t>2);
 r.select(0);assert.ok(r.order(17.5,3.5));
});
test('Black Envelope operation codes keep their doors unlocked and plans unchanged',()=>{
 for(const code of [0,1234,7777]){const s=makeOperation(code);assert.ok([...s.doors.values()].every(d=>!d.locked));assert.equal(s.state.security.computers.length,1);}
});
import {makeWarehouse} from '../src/warehouse.js';
import {briefingSummary as brief} from '../src/briefingView.js';
test('warehouse security: every system reachable, control door locked, idle team safe',()=>{
 const s=makeWarehouse(),sec=s.state.security;
 assert.equal(sec.sensors.length,2);assert.ok(s.doorAt(14,4).locked);
 for(const x of [...sec.terminals,...sec.computers,...sec.alarms]){assert.equal(s.geometry.blocked(x.x,x.y,'navigation'),false);assert.ok(s.path(s.state.agents[0],{x:Math.floor(x.x)+.5,y:Math.floor(x.y)+.5})?.length,x.id);}
 s.state.paused=false;for(let i=0;i<60;i++)s.tick(.1);assert.ok(s.state.agents.every(a=>a.exposure===0));
 const t=makeWarehouse({mode:'turns'});t.state.guards=[];t.state.agents[0].ap=99;assert.ok(t.previewMove(17.5,10.5).ok);
 assert.match(brief(makeWarehouse()).security,/terminal de control en Control.*panel de alarma en Carga/);
});
