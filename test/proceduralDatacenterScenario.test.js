import test from 'node:test';
import assert from 'node:assert/strict';
import {datacenterReference,formatDatacenterReference,parseProceduralReference,formatLabReference,formatWarehouseReference,formatFacilityReference} from '../src/facilityCatalog.js';
import {scenarioById,SCENARIOS} from '../src/scenarios.js';
test('datacenter seeds remain independent and explicit references override selected family',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatDatacenterReference(seed);
  assert.deepEqual(datacenterReference(id),{id,version:1,seed,family:'datacenter'});
  assert.equal(parseProceduralReference(String(seed),'datacenter-v1').id,id);
  assert.equal(parseProceduralReference(id,'lab-v1').id,id);
  for(const other of [formatLabReference(seed),formatWarehouseReference(seed),formatFacilityReference(seed,3)]){
   assert.equal(parseProceduralReference(other,'datacenter-v1').id,other);
   assert.notEqual(scenarioById(id).classicBestKey,scenarioById(other).classicBestKey);
  }
  const dc=scenarioById(id);
  assert.equal(dc.family,'datacenter');
  for(const mode of ['turns','realtime']){
   const a=dc.make({mode}),b=dc.make({mode});
   assert.equal(a.scenario,id);assert.ok(a.w>=32&&a.h>=23);assert.equal(a.state.security.sensors.length,3);
   assert.deepEqual(a.level.grid,b.level.grid);assert.ok(b.restore(a.snapshot()));
  }
 }
 for(const id of ['datacenter-proc-v2-42','datacenter-proc-v1-01','datacenter-proc-v1-4294967296'])assert.equal(parseProceduralReference(id,'datacenter-v1'),null);
 assert.equal(scenarioById('datacenter-proc-v2-42'),SCENARIOS[0]);
 assert.throws(()=>formatDatacenterReference(-1),RangeError);
});
