import test from 'node:test';
import assert from 'node:assert/strict';
import {briefingSummary} from '../src/briefingView.js';
import {makeOperation} from '../src/operation.js';
import {makeWarehouse} from '../src/warehouse.js';
test('briefing describes actual objective and extraction metadata for both scenarios',()=>{for(const sim of [makeOperation(0,{mode:'turns'}),makeOperation(4821,{mode:'turns',extraction:'alternate',security:'reinforced'}),makeWarehouse({mode:'realtime'})]){const r=briefingSummary(sim);assert.ok(r.objective.includes(sim.operation.room));assert.ok(r.extraction.includes(sim.operation.exitRoom));const n=sim.state.guards.length;assert.equal(r.threat.guards.level,n<=3?1:n<=5?2:3);assert.equal(!!r.optional,!!sim.state.intel);if(sim.state.intel)assert.ok(r.optional.includes(sim.state.intel.room));assert.equal(r.kits.length,2);}});
test('briefing updates only actual assigned gear and reports empty slot',()=>{const s=makeOperation(0,{mode:'turns'});assert.match(briefingSummary(s).kits[0],/Sin secundaria/);assert.ok(s.armoryEquip(0,'primary','mp5'));assert.match(briefingSummary(s).kits[0],/HK MP5 · Glock 18/);assert.match(briefingSummary(s).kits[1],/Sin secundaria/);});
import {makeLab} from '../src/lab.js';
import {applyCareer} from '../src/career.js';
test('briefing rates the threat without inventorying the building',()=>{
 const be=makeOperation(0,{mode:'turns'}),lab=makeLab(),wh=makeWarehouse();
 for(const sim of [be,lab,wh]){const r=briefingSummary(sim);assert.ok(r.threat.security.level>=1);assert.doesNotMatch(r.security,/\d/);
  for(const room of [...sim.state.security.terminals,...sim.state.security.computers,...sim.state.security.alarms].map(t=>t.room))assert.ok(!r.security.includes(room),room);}
 assert.equal(briefingSummary(be).threat.security.label,'Reforzada');assert.equal(briefingSummary(wh).threat.security.label,'Avanzada');
 const quiet=makeOperation(0);quiet.state.security={sensors:[],terminals:[],computers:[],locks:[],alarms:[]};assert.deepEqual([briefingSummary(quiet).threat.security.level,briefingSummary(quiet).security],[0,'']);
});
test('briefing shows each operative standing, skills and perks',()=>{
 const be=makeOperation(0,{mode:'turns'});assert.deepEqual(briefingSummary(be).service,['Recluta · 100 HP','Recluta · 100 HP']);assert.deepEqual(briefingSummary(be).perks,[[],[]]);
 const career={Vega:{xp:260,shots:60,damageTaken:100}};applyCareer(be,career);const r=briefingSummary(be,career);
 assert.equal(r.service[0],'Especialista · 105 HP');assert.equal(r.skills[0].find(k=>k.id==='marksmanship').value,60);assert.equal(r.skills[0].length,5);
 assert.deepEqual(r.perks[0].map(p=>p.name),['Recarga rápida','Ojo de halcón']);
});
