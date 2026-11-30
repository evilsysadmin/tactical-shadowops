import test from 'node:test';
import assert from 'node:assert/strict';
import {facilityReference,formatFacilityReference,parseFacilityReference,facilityScenario} from '../src/facilityCatalog.js';

test('versioned facility identity is strict and explicit references override default',()=>{
 assert.deepEqual(parseFacilityReference('42',2),{id:'facility-v2-42',version:2,seed:42});
 assert.deepEqual(parseFacilityReference(' facility-v1-42 ',2),{id:'facility-v1-42',version:1,seed:42});
 assert.equal(formatFacilityReference(0),'facility-v2-0');
 assert.equal(formatFacilityReference(4294967295,1),'facility-v1-4294967295');
 for(const id of ['facility-v3-42','facility-v2-01','facility-v2-4294967296','facility-v2--1','facility-v1-1e3',null])assert.equal(facilityReference(id),null);
 for(const value of [-1,1.5,4294967296,'42'])assert.throws(()=>formatFacilityReference(value),RangeError);
 assert.throws(()=>formatFacilityReference(42,3),RangeError);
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
