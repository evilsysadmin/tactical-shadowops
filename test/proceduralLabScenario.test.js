import test from 'node:test';
import assert from 'node:assert/strict';
import {labReference,formatLabReference,parseProceduralReference,formatWarehouseReference,formatFacilityReference} from '../src/facilityCatalog.js';
import {scenarioById,SCENARIOS} from '../src/scenarios.js';
test('lab seeds remain independent and explicit references override selected family',()=>{
 for(const seed of [0,42,4294967295]){
  const id=formatLabReference(seed);
  assert.deepEqual(labReference(id),{id,version:1,seed,family:'lab'});
  assert.equal(parseProceduralReference(String(seed),'lab-v1').id,id);
  assert.equal(parseProceduralReference(id,'warehouse-v1').id,id);
  assert.equal(parseProceduralReference(formatWarehouseReference(seed),'lab-v1').id,formatWarehouseReference(seed));
  assert.equal(parseProceduralReference(formatFacilityReference(seed,3),'lab-v1').id,formatFacilityReference(seed,3));
  const lab=scenarioById(id);
  assert.equal(lab.family,'lab');assert.notEqual(lab.classicBestKey,scenarioById(formatWarehouseReference(seed)).classicBestKey);
  for(const mode of ['turns','realtime']){
   const a=lab.make({mode}),b=lab.make({mode});
   assert.equal(a.scenario,id);assert.ok(a.w>=30&&a.h>=23);assert.equal(a.state.vents.length,1);
   assert.deepEqual(a.level.grid,b.level.grid);assert.ok(b.restore(a.snapshot()));
  }
 }
 for(const id of ['lab-proc-v2-42','lab-proc-v1-01','lab-proc-v1-4294967296'])assert.equal(parseProceduralReference(id,'lab-v1'),null);
 assert.equal(scenarioById('lab-proc-v2-42'),SCENARIOS[0]);
 assert.throws(()=>formatLabReference(-1),RangeError);
});
