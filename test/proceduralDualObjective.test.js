import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityScenario,formatFacilityReference,parseFacilityReference} from '../src/facilityCatalog.js';
import {dualObjectiveFacilityBlueprint} from '../src/proceduralDualObjective.js';
import {parseLevel} from '../src/levels.js';
import {briefingSummary} from '../src/briefingView.js';

function setup(seed,version=4,mode='realtime'){
 const sim=facilityScenario(formatFacilityReference(seed,version)).make({mode});
 for(const g of sim.state.guards)Object.assign(g,{hp:0,discovered:true,missed:true});
 sim.state.paused=false;
 return sim;
}
function tick(sim){
 if(sim.state.mode==='turns'){sim.state.turn.stage='action';sim.state.turn.remaining=.3;}
 sim.tick(.1);
}
function pick(sim,p){Object.assign(sim.state.agents[0],{x:p.x,y:p.y});tick(sim);}
function extract(sim){for(const a of sim.state.agents)Object.assign(a,{x:sim.exit.x,y:sim.exit.y});tick(sim);}

test('v4 is reproducible and leaves legacy identity, layout and optional rules unchanged',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatFacilityReference(seed,4);
  assert.equal(parseFacilityReference(id,2).id,id);
  const a=setup(seed),b=setup(seed,3);
  assert.equal(a.level.requiresIntel,true);
  assert.equal(b.level.requiresIntel,undefined);
  assert.deepEqual(a.level.grid,b.level.grid);
  assert.notEqual(a.level.bestKey,b.level.bestKey);
  assert.ok(a.objective.x!==a.state.intel.x||a.objective.y!==a.state.intel.y);
  assert.ok(a.path(a.objective,a.state.intel)?.length);
  assert.ok(a.path(a.state.intel,a.exit)?.length);
  assert.equal(formatFacilityReference(seed),formatFacilityReference(seed,2));
  assert.match(briefingSummary(a).optional,/Obligatorio/);
  assert.match(briefingSummary(b).optional,/Si os da tiempo/);
 }
});

test('level validation rejects mandatory intelligence without an intel tile',()=>{
 const raw=dualObjectiveFacilityBlueprint(42);
 assert.throws(()=>parseLevel({...raw,intel:null}),/required intelligence/);
});

test('both objectives are required for v4 extraction in both modes and survive reload',()=>{
 for(const mode of ['turns','realtime']){
  const sim=setup(42,4,mode);
  pick(sim,sim.objective);
  assert.equal(sim.state.carrier,0);
  extract(sim);assert.equal(sim.state.phase,'active');
  const again=setup(42,4,mode);
  assert.ok(again.restore(sim.snapshot()));
  again.state.paused=false;
  extract(again);assert.equal(again.state.phase,'active');
  pick(again,again.state.intel);assert.equal(again.state.intel.collected,true);
  extract(again);assert.equal(again.state.phase,'won');
 }
});

test('intel first is valid; v3 still extracts with the dossier alone',()=>{
 const sim=setup(42);
 pick(sim,sim.state.intel);
 extract(sim);assert.equal(sim.state.phase,'active');
 pick(sim,sim.objective);extract(sim);assert.equal(sim.state.phase,'won');
 const old=setup(42,3);
 pick(old,old.objective);extract(old);assert.equal(old.state.phase,'won');
});
test('papers the client insists on are not offered as an extra',async()=>{
 const {scenarioById}=await import('../src/scenarios.js'),{briefingSummary}=await import('../src/briefingView.js'),sim=scenarioById('bank-v1').make({mode:'turns',contractRequiresIntel:true});
 assert.match(briefingSummary(sim).optional,/^Si os da tiempo/);sim.contractIntel=true;assert.match(briefingSummary(sim).optional,/^Los otros papeles están en /);
});
