import test from 'node:test';
import assert from 'node:assert/strict';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
import {BOSS_PRIZES} from '../src/enemyProfiles.js';
import {encounterTier} from '../src/encounterTier.js';
import {withRegion} from '../src/localGuns.js';
import {jobSite} from '../src/worldMap.js';
import {scenarioById} from '../src/scenarios.js';
test('the first job is three rookies and a boss whose gun is always worth taking',()=>{
 const job=SIDE_JOBS.find(j=>j.id==='rook-warehouse'),tier=withRegion(encounterTier({sideJob:job,reputation:0}),jobSite(job));
 for(let seed=1;seed<40;seed++){
  const sim=scenarioById(job.scenario).make({mode:'turns',encounterTier:tier,encounterSeed:seed*977}),guards=sim.state.guards.filter(g=>!g.outside);
  assert.equal(guards.length,3);assert.ok(guards.every(g=>g.rank==='rookie'));assert.deepEqual(guards.map(g=>g.profile.id),['thug','gang-soldier','lieutenant']);
  assert.ok(BOSS_PRIZES.includes(guards[2].inventory.equipment.find(e=>e.group==='weapons').id));
  assert.equal(scenarioById(job.scenario).make({mode:'turns',encounterTier:tier,encounterSeed:seed*977}).restore(sim.snapshot()),true);
 }
});
