import test from 'node:test';
import assert from 'node:assert/strict';
import {guardDisrupted,applyCriticalDisruption,expireGuardDisruption} from '../src/guardDisruption.js';
test('one-phase game status is absent on normal hits and defeated units, and never stacks',()=>{
 const guard={hp:40};
 assert.equal(guardDisrupted(guard,1),false);
 assert.equal(applyCriticalDisruption(guard,1,false),false);
 assert.equal(applyCriticalDisruption({hp:0},1,true),false);
 assert.equal(applyCriticalDisruption(guard,1,true),true);
 assert.equal(applyCriticalDisruption(guard,1,true),true);
 assert.equal(guard.disruptedRound,1);
 assert.equal(guardDisrupted(guard,2),false);
 expireGuardDisruption(guard,2);
 assert.deepEqual(guard,{hp:40});
});
