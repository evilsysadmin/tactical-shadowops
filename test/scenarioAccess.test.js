import test from 'node:test';
import assert from 'node:assert/strict';
import {freeOperationLock,freeOperationLockLabel,CORPORATE_SCENARIOS} from '../src/scenarioAccess.js';
import {SCENARIOS} from '../src/scenarios.js';

test('corporate sites wait for street reputation; underworld sites are always open',()=>{
 for(const id of CORPORATE_SCENARIOS){
  assert.ok(SCENARIOS.some(s=>s.id===id),id+' is a registered scenario');
  assert.deepEqual(freeOperationLock(id,0),{reputation:0,required:15});
  assert.deepEqual(freeOperationLock(id,14),{reputation:14,required:15});
  assert.equal(freeOperationLock(id,15),null);
 }
 for(const id of ['warehouse-v1','docks-v1','black-envelope','warehouse-proc-v1-42'])assert.equal(freeOperationLock(id,0),null);
 assert.deepEqual(freeOperationLock('bank-v1',-3),{reputation:0,required:15});
 assert.deepEqual(freeOperationLock('bank-v1',undefined),{reputation:0,required:15});
 assert.match(freeOperationLockLabel(freeOperationLock('hotel-v1',6)),/6\/15/);
});
