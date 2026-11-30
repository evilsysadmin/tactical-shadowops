import test from 'node:test';
import assert from 'node:assert/strict';
import {warehouseReference,formatWarehouseReference,parseProceduralReference,formatFacilityReference} from '../src/facilityCatalog.js';
import {scenarioById,SCENARIOS,facilitySeed} from '../src/scenarios.js';
test('warehouse identity is separate, canonical and explicitly overrides selected typology',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatWarehouseReference(seed);
  assert.deepEqual(warehouseReference(id),{id,version:1,seed,family:'warehouse'});
  assert.equal(parseProceduralReference(String(seed),'warehouse-v1').id,id);
  assert.equal(parseProceduralReference(' '+id+' ','2').id,id);
  assert.equal(parseProceduralReference(formatFacilityReference(seed,3),'warehouse-v1').id,formatFacilityReference(seed,3));
  assert.equal(parseProceduralReference(String(seed),'2').id,formatFacilityReference(seed,2));
  assert.equal(facilitySeed(id),null);
 }
 for(const s of ['warehouse-proc-v2-42','warehouse-proc-v1-01','warehouse-proc-v1-4294967296','warehouse-proc-v1--1',null])assert.equal(warehouseReference(s),null);
 assert.equal(parseProceduralReference('01','warehouse-v1'),null);
 assert.equal(parseProceduralReference('42','unknown'),null);
 assert.throws(()=>formatWarehouseReference(-1),RangeError);
});
test('warehouse registry builds playable reproducible simulations with independent score identities',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatWarehouseReference(seed),warehouse=scenarioById(id),facility=scenarioById(formatFacilityReference(seed,2));
  assert.equal(warehouse.id,id);assert.equal(warehouse.procedural,true);assert.equal(warehouse.family,'warehouse');
  assert.notEqual(warehouse.classicBestKey,facility.classicBestKey);
  for(const mode of ['turns','realtime']){
   const a=warehouse.make({mode}),b=warehouse.make({mode});
   assert.equal(a.scenario,id);assert.equal(a.level.rooms.length,4);assert.ok(a.w>=29);
   assert.deepEqual(a.level.grid,b.level.grid);assert.ok(b.restore(a.snapshot()));
   assert.equal(a.state.security.sensors.length,1);assert.ok(a.path(a.exit,a.objective)?.length);
  }
 }
 assert.equal(scenarioById('warehouse-proc-v2-42'),SCENARIOS[0]);
});
