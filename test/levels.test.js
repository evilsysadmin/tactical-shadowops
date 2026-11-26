import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEVELS,parseLevel,levelById,zoneAt,makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
import {SCENARIOS} from '../src/scenarios.js';
const raw=name=>JSON.parse(readFileSync(new URL('../src/maps/'+name+'.json',import.meta.url)));
test('every map file parses into a playable scenario',()=>{
 assert.deepEqual(LEVELS.map(l=>l.id),['warehouse-v1','lab-v1']);
 for(const level of LEVELS){
  const sim=makeLevel(level,makeSim);
  assert.equal(sim.scenario,level.id);assert.equal(sim.level,level);
  assert.deepEqual([sim.w,sim.h],[level.w,level.h]);
  assert.equal(sim.state.guards.length,level.patrols.length);
  assert.equal(sim.state.hideSpots.length,level.furniture.filter(p=>p.frame==='cabinet').length);
  assert.ok(Math.hypot(sim.objective.x-(level.objective.x+.5),sim.objective.y-(level.objective.y+.5))<1e-9,'D tile is the dossier');
  assert.ok(Math.hypot(sim.exit.x-(level.exit.x+.5),sim.exit.y-(level.exit.y+.5))<1e-9,'E tile is the extraction');
  assert.ok(SCENARIOS.some(s=>s.id===level.id&&s.make({mode:'turns'}).scenario===level.id),'registered');
 }
});
test('sensor facing is in degrees; colours become numbers; zones fall back to the default floor',()=>{
 const lab=levelById('lab-v1');
 assert.equal(lab.security.sensors.find(s=>s.id==='sensor-corridor').angle,Math.PI);
 assert.equal(typeof lab.lights[0].color,'number');
 assert.equal(zoneAt(lab,17,2),'cleanroom');assert.equal(zoneAt(lab,2,10),lab.floor);
 assert.equal(levelById('nope'),null);
});
test('a malformed map fails with a clear message',()=>{
 const base=raw('warehouse');
 const bad=(patch,pattern)=>assert.throws(()=>parseLevel({...structuredClone(base),...patch(structuredClone(base))}),pattern);
 bad(m=>({grid:m.grid.map((r,y)=>y===3?r+'.':r)}),/row 3 must be 20 wide/);
 bad(m=>({grid:m.grid.map((r,y)=>y===4?r.slice(0,5)+'?'+r.slice(6):r)}),/unknown tile "\?"/);
 bad(m=>({grid:m.grid.map((r,y)=>y===4?'.'+r.slice(1):r)}),/outer wall open at row 4/);
 bad(m=>({grid:m.grid.map(r=>r.replace('E','.'))}),/exactly one E/);
 bad(m=>({furniture:m.furniture.slice(1)}),/has no furniture record/);
 bad(m=>({furniture:[...m.furniture,{x:2,y:2,frame:'crate',w:.5,h:.5}]}),/not on an F tile/);
 bad(m=>({patrols:[[[0,0]]]}),/patrol 0 point 0,0 is not floor/);
 bad(m=>({security:{...m.security,terminals:[{id:'t',x:2,y:2,links:['ghost']}]}}),/links unknown sensor ghost/);
 bad(m=>({security:{...m.security,locks:[[2,2]]}}),/is not on a door/);
 bad(m=>({lights:[{...m.lights[0],color:'red'}]}),/colour must be #rrggbb/);
});
