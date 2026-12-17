import test from 'node:test';
import assert from 'node:assert/strict';
import {scenarioById} from '../src/scenarios.js';
import {intelAvailable,intelRoundsRemaining} from '../src/intelWindow.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
test('required intelligence contracts do not inherit optional objective clocks',()=>{
 for(const job of SIDE_JOBS.filter(j=>j.requiresIntel)){
  const s=scenarioById(job.scenario).make({mode:'turns',contractRequiresIntel:true});
  assert.ok(s.state.intel,job.id);
  assert.equal(s.state.intel.expiresAtRound,undefined,job.id);
  assert.equal(s.state.intel.roundsAfterPrimary,undefined,job.id);
  s.state.turn.round=30;
  assert.ok(intelAvailable(s.state),job.id);
  assert.equal(intelRoundsRemaining(s.state),null,job.id);
 }
});
test('free operations keep their authored clock and a legacy snapshot retains its saved state',()=>{
 const lab=scenarioById('lab-v1'),bank=scenarioById('bank-v1');
 assert.equal(lab.make({mode:'turns'}).state.intel.expiresAtRound,12);
 assert.equal(bank.make({mode:'turns'}).state.intel.roundsAfterPrimary,8);
 const old=lab.make({mode:'turns'}),contract=lab.make({mode:'turns',contractRequiresIntel:true});
 assert.ok(contract.restore(old.snapshot()));
 assert.equal(contract.state.intel.expiresAtRound,12);
});
