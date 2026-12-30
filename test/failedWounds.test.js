import test from 'node:test';
import assert from 'node:assert/strict';
import {beginEconomyRun,readEconomy,settleEconomyRun,quoteMercenaryTreatment} from '../src/economy.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {captureFailedWounds,failedWounds,WORST_AFTER_FAILURE} from '../src/mercenaryMedical.js';
test('a bad night leaves marks, but never puts anybody at death\'s door',()=>{
 const w=captureFailedWounds([{name:'Vega',hp:0,maxHp:100},{name:'Echo',hp:90,maxHp:115}]);
 assert.deepEqual(w,{Vega:WORST_AFTER_FAILURE,Echo:25});
});
test('failing never heals an older wound',()=>{
 assert.deepEqual(failedWounds({Vega:70,Echo:0},{Vega:10,Echo:30}),{Vega:70,Echo:30});
 assert.deepEqual(failedWounds(undefined,{Vega:999,Echo:0}),{Vega:WORST_AFTER_FAILURE,Echo:0});
});
