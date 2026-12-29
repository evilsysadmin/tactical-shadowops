import test from 'node:test';import assert from 'node:assert/strict';
import {renownSteps,RENOWN_STEPS} from '../src/companyPlate.js';
test('the renown bar lights from the first point and fills only at the top',()=>{
 assert.equal(renownSteps(0),0);assert.equal(renownSteps(1),1);assert.equal(renownSteps(11),2);assert.equal(renownSteps(99),RENOWN_STEPS-1);assert.equal(renownSteps(100),RENOWN_STEPS);
});
