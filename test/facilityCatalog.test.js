import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityReference,formatFacilityReference,parseFacilityReference,facilityScenario,warehouseReference,formatWarehouseReference,parseProceduralReference,warehouseScenario} from '../src/facilityCatalog.js';

test('versioned facility identity is strict and explicit references override default',()=>{
 assert.deepEqual(parseFacilityReference('42',2),{id:'facility-v2-42',version:2,seed:42});
 assert.deepEqual(parseFacilityReference(' facility-v1-42 ',2),{id:'facility-v1-42',version:1,seed:42});
 assert.equal(formatFacilityReference(0),'facility-v2-0');
 assert.equal(formatFacilityReference(4294967295,1),'facility-v1-4294967295');
 for(const id of ['facility-v4-42','facility-v2-01','facility-v2-4294967296','facility-v2--1','facility-v1-1e3',null])assert.equal(facilityReference(id),null);
 for(const value of [-1,1.5,4294967296,'42'])assert.throws(()=>formatFacilityReference(value),RangeError);
 assert.throws(()=>formatFacilityReference(42,4),RangeError);
});
test('both scenario versions recreate their own security and score identity',()=>{
 for(const seed of [0,42,4294967295]){
  const v1=facilityScenario(formatFacilityReference(seed,1)),v2=facilityScenario(formatFacilityReference(seed,2));
  assert.notEqual(v1.id,v2.id);assert.notEqual(v1.classicBestKey,v2.classicBestKey);
  const a=v1.make({mode:'turns'}),b=v2.make({mode:'turns'}),c=v2.make({mode:'turns'});
  assert.equal(a.state.security.sensors.length,0);assert.equal(b.state.security.sensors.length,2);
  assert.deepEqual(b.level.grid,c.level.grid);
  assert.ok(c.restore(b.snapshot()));
  assert.equal(c.scenario,v2.id);
 }
 assert.equal(facilityScenario('unknown'),null);
});

test('connected v3 is explicitly selectable and preserves default v2 and legacy versions',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatFacilityReference(seed,3),ref=parseFacilityReference(id,2);
  assert.deepEqual(ref,{id,version:3,seed});assert.equal(parseFacilityReference(String(seed),3).id,id);
  const v3=facilityScenario(id),v2=facilityScenario(formatFacilityReference(seed,2));
  assert.notEqual(v3.classicBestKey,v2.classicBestKey);
  const sim=v3.make({mode:'turns'}),again=v3.make({mode:'turns'});
  assert.equal(sim.state.vents.length,1);assert.equal(sim.state.security.sensors.length,2);
  assert.deepEqual(sim.level.grid,again.level.grid);assert.ok(again.restore(sim.snapshot()));
  assert.equal(formatFacilityReference(seed),formatFacilityReference(seed,2));
 }
});

test('warehouse identity stays separate from facilities and restores its own layout',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatWarehouseReference(seed);
  assert.deepEqual(warehouseReference(id),{id,version:1,seed,family:'warehouse'});
  assert.equal(parseProceduralReference(String(seed),'warehouse').id,id);
  assert.equal(parseProceduralReference(id,'2').id,id);
  assert.equal(parseProceduralReference('facility-v3-'+seed,'warehouse').id,'facility-v3-'+seed);
  const a=warehouseScenario(id),b=warehouseScenario(id),sim=a.make({mode:'turns'});
  assert.equal(sim.scenario,id);assert.ok(sim.w>=29&&sim.h>=19);
  assert.notEqual(a.classicBestKey,facilityScenario('facility-v1-'+seed).classicBestKey);
  assert.ok(b.make({mode:'turns'}).restore(sim.snapshot()));
 }
 for(const id of ['warehouse-proc-v2-42','warehouse-proc-v1-01','warehouse-proc-v1-4294967296'])assert.equal(parseProceduralReference(id,'warehouse'),null);
});
