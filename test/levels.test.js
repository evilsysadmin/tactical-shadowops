import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEVELS,parseLevel,levelById,zoneAt,makeLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
import {SCENARIOS} from '../src/scenarios.js';
const raw=name=>JSON.parse(readFileSync(new URL('../src/maps/'+name+'.json',import.meta.url)));
test('every map file parses into a playable scenario',()=>{
 assert.deepEqual(LEVELS.map(l=>l.id),['black-envelope','warehouse-v1','lab-v1','consulate-v1','hotel-v1','bank-v1','docks-v1','warehouse-expanded-v1','biker-club-v1','biker-den-v1','mall-v1','barracks-v1','villa-v1','desert-town-v1','mountain-fort-v1','sahel-mine-v1','radio-station-v1','rail-yard-v1','garage-v1','coast-road-v1','night-train-v1','smugglers-cove-v1','mountain-pass-v1']);
 for(const level of LEVELS){
  const sim=makeLevel(level,makeSim);
  assert.equal(sim.scenario,level.id);assert.equal(sim.level,level);
  assert.deepEqual([sim.w,sim.h],[level.w,level.h]);
  assert.equal(sim.state.guards.length,level.patrols.length);
  assert.equal(sim.state.hideSpots.length,level.furniture.filter(p=>p.frame==='cabinet').length);
  assert.ok(Math.hypot(sim.objective.x-(level.objective.x+.5),sim.objective.y-(level.objective.y+.5))<1e-9,'D tile is the dossier');
  assert.ok(Math.hypot(sim.exit.x-(level.exit.x+.5),sim.exit.y-(level.exit.y+.5))<1e-9,'E tile is the extraction');
  const entry=SCENARIOS.find(s=>s.id===level.id);assert.ok(entry,'registered');assert.equal(entry.title,level.title);assert.equal(entry.seeded,!!level.operations);
  if(!level.operations)assert.equal(entry.make({mode:'turns'}).scenario,level.id);
 }
});
test('every authored map is playable: dossier and exit reachable, and an idle squad stays unseen at the start',()=>{
 for(const level of LEVELS.filter(l=>!l.operations)){
  const sim=makeLevel(level,makeSim);
  for(const a of sim.state.agents)assert.ok(sim.path(a,sim.objective)?.length,level.id+': dossier reachable');
  assert.ok(sim.path(sim.objective,sim.exit)?.length,level.id+': exit reachable from the dossier');
  sim.state.paused=false;for(let i=0;i<100;i++)sim.tick(.05);
  assert.equal(sim.state.compromised,false,level.id);assert.ok(sim.state.agents.every(a=>a.exposure===0),level.id+': unseen for 5 s');
 }
});
test('sensor facing is in degrees; colours become numbers; zones fall back to the default floor',()=>{
 const lab=levelById('lab-v1');
 assert.equal(lab.security.sensors.find(s=>s.id==='sensor-corridor').angle,Math.PI);
 assert.equal(typeof lab.lights[0].color,'number');
 assert.equal(zoneAt(lab,17,2),'cleanroom');assert.equal(zoneAt(lab,2,10),lab.floor);
 assert.equal(levelById('nope'),null);
});
test('Black Envelope comes from its map file, including the operation generator data',async()=>{
 const {MAP,THIN_WALLS}=await import('../src/sim.js'),{FURNITURE}=await import('../src/furniture.js'),{OBJECTIVE_SITES,EXTRACTION_SITES,CLASSIC_PATROLS}=await import('../src/operation.js');
 const be=levelById('black-envelope');
 assert.equal(MAP,be.grid);assert.equal(THIN_WALLS,be.thinWalls);assert.equal(FURNITURE,be.furniture);
 assert.equal(OBJECTIVE_SITES,be.operations.sites);assert.equal(EXTRACTION_SITES,be.operations.extractions);assert.equal(CLASSIC_PATROLS,be.patrols);
 assert.equal(be.security.sensors.find(s=>s.id==='sensor-south').phase,Math.PI);
 assert.equal(be.builtins.find(b=>b.frame==='largeDesk').span,2);
});
test('generator sites must stay clear: furniture on an extraction or reinforcement tile is rejected',()=>{
 const base=raw('black-envelope');
 const withCabinet=(x,y)=>{const m=structuredClone(base);m.grid[y]=m.grid[y].slice(0,x)+'F'+m.grid[y].slice(x+1);m.furniture.push({x,y,frame:'cabinet',w:.48,h:.82});return m;};
 assert.throws(()=>parseLevel(withCabinet(1,11)),/extraction site 1,11 is not floor/);
 assert.throws(()=>parseLevel(withCabinet(18,3)),/reinforcement loop 3 point 18,3 is not floor/);
 assert.throws(()=>parseLevel({...base,thinWalls:[{x:2,y:2,axis:'vertical'}]}),/thin wall at 2,2 is not on a # tile/);
 assert.throws(()=>parseLevel({...base,operations:{...base.operations,doors:[[2,2]]}}),/operation door 2,2 is not a door/);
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

test('authored secondary intelligence is reachable, independent and collectable',()=>{
 for(const id of ['lab-v1','bank-v1','docks-v1','warehouse-v1','consulate-v1','hotel-v1']){
  const level=levelById(id),s=makeLevel(level,makeSim),intel=s.state.intel;
  assert.ok(intel,id);assert.equal(intel.room,level.intel.room);assert.equal(intel.collected,false);
  assert.ok(!s.geometry.blocked(intel.x,intel.y,'navigation'),id);
  for(const a of s.state.agents)assert.ok(s.path(a,intel)?.length,id+': intel reachable');
  assert.ok(s.path(intel,s.exit)?.length,id+': exit reachable from intel');
  s.state.guards=[];s.state.paused=false;Object.assign(s.state.agents[0],{x:intel.x,y:intel.y});s.tick(.01);
  assert.equal(intel.collected,true,id);
  assert.equal(makeLevel(level,makeSim).state.intel.collected,false,id+': fresh mission');
 }
 assert.equal(makeLevel(levelById('black-envelope'),makeSim).state.intel??null,null);
});
test('authored intel must be on plain floor with a named room',()=>{
 const base=raw('lab');
 for(const intel of [{x:0,y:0,room:'Wall'},{x:17,y:2,room:'Dossier'},{x:10,y:9,room:''},{x:10.5,y:9,room:'Biolab'}]){
  assert.throws(()=>parseLevel({...base,intel}),/secondary intel needs a plain floor tile and room/);
 }
});

test('new authored optional objectives never gate primary extraction or invalidate legacy empty intel snapshots',()=>{
 for(const id of ['warehouse-v1','consulate-v1','hotel-v1']){
  const level=levelById(id),s=makeLevel(level,makeSim);
  assert.notEqual(level.intel.room,level.objectiveRoom);
  assert.notEqual(level.requiresIntel,true);
  const old=s.snapshot();old.state.intel=null;
  assert.ok(s.restore(old));assert.equal(s.state.intel,null);
  const fresh=makeLevel(level,makeSim);
  for(const g of fresh.state.guards){g.hp=0;g.mode='down';g.discovered=true;}
  fresh.state.paused=false;
  Object.assign(fresh.state.agents[0],fresh.objective);fresh.tick(.01);
  assert.equal(fresh.state.carrier,0);
  fresh.state.agents.forEach(a=>Object.assign(a,fresh.exit));fresh.tick(.01);
  assert.equal(fresh.state.phase,'won',id);
  assert.equal(fresh.state.intel.collected,false,id);
 }
});

test('expanded warehouse adds connected flanking space without changing the original map',()=>{
 const original=levelById('warehouse-v1'),expanded=levelById('warehouse-expanded-v1');
 assert.deepEqual([original.w,original.h],[20,13]);assert.deepEqual([expanded.w,expanded.h],[26,17]);
 assert.equal(expanded.grid[6][19],'+');assert.equal(expanded.grid[12][10],'+');
 const sim=makeLevel(expanded,makeSim,{mode:'turns'});
 assert.ok(sim.path({x:2.5,y:1.5},{x:22.5,y:6.5}));
 assert.ok(sim.path({x:2.5,y:1.5},{x:10.5,y:14.5}));
});

test('every obstacle kind is drawn, phrased and used somewhere, and most of the floor has cover at hand',async()=>{
 const {OBSTACLE_FRAMES,OBSTACLE_SIZE}=await import('../src/sprites.js'),{coverPhrase}=await import('../src/coverSpot.js');
 const used=new Set(LEVELS.flatMap(l=>[...l.furniture,...l.builtins].map(p=>p.frame)));
 for(const f of OBSTACLE_FRAMES){assert.ok(used.has(f),f+' is on some map');assert.equal(OBSTACLE_SIZE[f].length,2);assert.match(coverPhrase(f),/^tras /);}
 for(const l of LEVELS.filter(l=>!l.id.startsWith('black-envelope'))){
  let floor=0,near=0;l.grid.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')return;floor++;if([...l.furniture,...l.builtins.flatMap(p=>Array.from({length:p.span||1},(_,i)=>({x:p.x+i,y:p.y})))].some(p=>Math.hypot(p.x-x,p.y-y)<=1.5))near++;}));
  assert.ok(near/floor>.5,l.id+' '+near/floor);
 }
});

test('rail yard and parking garage support distinct contract objectives and traversable entries',async()=>{
 const {SIDE_JOBS}=await import('../src/mercenarySideJobs.js');
 const rail=levelById('rail-yard-v1'),garage=levelById('garage-v1');
 const railJob=SIDE_JOBS.find(j=>j.scenario===rail.id),garageJob=SIDE_JOBS.find(j=>j.scenario===garage.id);
 const hold=makeLevel(rail,makeSim,{mode:'turns',encounterTier:'private',encounterSeed:12});
 assert.ok(railJob.siege);assert.equal(hold.state.siege.rounds,4);
 assert.equal(hold.state.guards.filter(g=>g.outside).length,4);
 assert.equal(new Set(hold.state.siege.waves.map(w=>w.gate.join(','))).size,2);
 const rescue=makeLevel(garage,makeSim,{mode:'turns',rescue:garageJob.rescue,encounterTier:'street',encounterSeed:12});
 assert.equal(rescue.state.rescueOnly,true);assert.equal(rescue.state.rescue.id,garageJob.rescue.id);
 assert.ok(rescue.geometry.clearWalk(rescue.state.rescue,rescue.state.rescue));
 assert.ok(rescue.path(rescue.state.rescue,rescue.exit)?.length);
 for(const level of [rail,garage]){assert.equal(level.intel,null);assert.ok(level.builtins.length>0);}
});
