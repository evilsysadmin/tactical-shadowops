import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLab,LAB_MAP,LAB_FURNITURE,LAB_ID} from '../src/lab.js';
import {SCENARIOS,scenarioById} from '../src/scenarios.js';
import {interiorPlan} from '../src/interior.js';
import {floorKind,ambientLight} from '../src/environment.js';
import {briefingSummary} from '../src/briefingView.js';
const passable=(s,x,y)=>!s.geometry.blocked(x+.5,y+.5,'navigation');
test('lab map is rectangular, every rack/bench/crate has a fitted footprint and blocks its tile',()=>{
 assert.ok(LAB_MAP.every(r=>r.length===20));assert.equal(LAB_MAP.length,13);
 const s=makeLab(),fs=LAB_MAP.flatMap((r,y)=>[...r].map((c,x)=>c==='F'?x+','+y:null)).filter(Boolean);
 assert.deepEqual(fs.sort(),LAB_FURNITURE.map(p=>p.x+','+p.y).sort());
 for(const p of LAB_FURNITURE)assert.equal(passable(s,p.x,p.y),false);
 assert.equal(s.geometry.obstacles.filter(o=>o.kind==='furniture').length,LAB_FURNITURE.length);
});
test('objective, extraction, terminal and every patrol point are reachable; idle team is safe',()=>{
 const s=makeLab();
 assert.ok(s.path(s.state.agents[0],s.objective)?.length);assert.ok(s.path(s.objective,s.exit)?.length);
 for(const t of s.state.security.terminals)assert.ok(s.path(s.state.agents[0],{x:Math.floor(t.x)+.5,y:Math.floor(t.y)+.5})?.length);
 for(const g of s.state.guards)for(const [x,y] of g.points){assert.ok(passable(s,x,y));assert.ok(s.path(g,{x:x+.5,y:y+.5})?.length);}
 for(const x of s.state.security.sensors)assert.equal(s.geometry.blocked(x.x,x.y,'vision'),false);
 s.state.paused=false;for(let i=0;i<60;i++)s.tick(.1);assert.ok(s.state.agents.every(a=>a.exposure===0));assert.equal(s.state.phase,'active');
});
test('server racks give partial cover across the hall in turn mode',()=>{
 const s=makeLab({mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:7.5,y:2.5});Object.assign(g,{x:9.5,y:2.5,angle:Math.PI});
 const p=s.previewAttack(0);assert.ok(p);assert.notEqual(p.cover,'none');
});
test('registry, briefing and art recognise the lab without touching Black Envelope',()=>{
 assert.equal(scenarioById(LAB_ID).name,'Laboratorio Helix');assert.equal(scenarioById('nope').id,'black-envelope');
 assert.equal(new Set(SCENARIOS.map(s=>s.id)).size,SCENARIOS.length);assert.equal(new Set(SCENARIOS.map(s=>s.classicBestKey)).size,SCENARIOS.length);assert.ok(SCENARIOS.length>=4);
 const s=makeLab();assert.equal(briefingSummary(s).scenario,LAB_ID);
 const plan=interiorPlan(s.cell,LAB_ID);assert.equal(plan.props.length,LAB_FURNITURE.length);
 for(const d of plan.details)assert.equal(s.cell(d.x,d.y),'.');
 assert.equal(floorKind(10,3,LAB_ID),'datacenter');assert.equal(floorKind(17,2,LAB_ID),'cleanroom');assert.equal(floorKind(10,3,'black-envelope'),'concrete');
 assert.ok(ambientLight(10,3,LAB_ID).alpha>0);assert.equal(ambientLight(10,3.2,'black-envelope').color===0x7fb6e8,false);
});
