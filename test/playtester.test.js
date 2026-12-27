import test from 'node:test';
import assert from 'node:assert/strict';
import {runPlaytest,summarizePlaytests,PLAYTEST_SCENARIOS} from '../scripts/playtester.mjs';
test('seeded playtester is repeatable and actually commits normal game actions',()=>{
 const opts={scenario:PLAYTEST_SCENARIOS[0],seed:7,maxRounds:2,maxActions:20};
 const a=runPlaytest(opts),b=runPlaytest(opts);
 assert.deepEqual(a,b);assert.equal(a.issue,null);assert.ok(a.actions>0);
 assert.ok(a.counts.move>0);assert.ok(a.actions<=20);
 assert.equal(Object.values(a.counts).reduce((x,y)=>x+y,0),a.actions);
 assert.equal(summarizePlaytests([a,b]).runs,2);
});
test('playtest budget and invalid configuration are distinct from game failures',()=>{
 const r=runPlaytest({seed:1,maxActions:1});
 assert.equal(r.issue,null);assert.equal(r.outcome,'budget');assert.equal(r.actions,1);
 assert.throws(()=>runPlaytest({seed:-1}),/invalid seed/);
 assert.throws(()=>runPlaytest({scenario:'unknown'}),/unknown scenario/);
 assert.throws(()=>runPlaytest({maxRounds:0}),/invalid limits/);
});
