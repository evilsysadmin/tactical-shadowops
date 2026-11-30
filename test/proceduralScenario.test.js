import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENARIOS,scenarioById,facilitySeed,facilityId,parseFacilitySeed} from '../src/scenarios.js';
test('facility IDs are canonical and keep existing authored registry unchanged',()=>{
 for(const seed of [0,42,4294967295]){
  const id=facilityId(seed);assert.equal(facilitySeed(id),seed);
  const a=scenarioById(id),b=scenarioById(id);
  assert.equal(a.id,id);assert.equal(a.procedural,true);assert.equal(a.seed,seed);assert.equal(a.seeded,false);
  const sim=a.make({mode:'turns'}),again=b.make({mode:'turns'});
  assert.equal(sim.scenario,id);assert.deepEqual(sim.level.grid,again.level.grid);assert.ok(sim.w>=26&&sim.h>=17);
  assert.equal(again.restore(sim.snapshot()),true);
  assert.equal(a.classicBestKey,b.classicBestKey);
 }
 for(const id of ['facility-v1-01','facility-v1-4294967296','facility-v1--1','facility-v4-42','facility-v1-1e3'])assert.equal(scenarioById(id),SCENARIOS[0]);
 assert.ok(SCENARIOS.every(s=>!s.procedural));
});

test('seed entry accepts canonical decimal seeds and shareable v1 IDs only',()=>{
 for(const [text,seed] of [['0',0],[' 42 ',42],['4294967295',4294967295],['facility-v1-42',42]])assert.equal(parseFacilitySeed(text),seed);
 for(const text of ['', '01','-1','1e3','1.5','4294967296','facility-v2-42','42abc',null,42])assert.equal(parseFacilitySeed(text),null);
});

test('registry exposes secured facilities without replacing original identities',()=>{
 const a=scenarioById('facility-v1-42'),b=scenarioById('facility-v2-42');
 assert.equal(a.version,1);assert.equal(b.version,2);assert.notEqual(a.classicBestKey,b.classicBestKey);
 assert.equal(a.make({mode:'turns'}).state.security.sensors.length,0);
 const sim=b.make({mode:'turns'});assert.equal(sim.state.security.sensors.length,2);assert.equal(sim.state.security.locks.length,1);
 assert.ok(b.make({mode:'turns'}).restore(sim.snapshot()));
});

test('registry exposes connected v3 without changing legacy seed helpers',()=>{
 const s=scenarioById('facility-v3-42');assert.equal(s.version,3);assert.equal(s.seed,42);
 assert.equal(s.make({mode:'realtime'}).state.vents.length,1);
 assert.equal(facilitySeed(s.id),null);assert.equal(parseFacilitySeed(s.id),null);
});
