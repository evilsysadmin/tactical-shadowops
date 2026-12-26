import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReports} from '../scripts/playtest-compare.mjs';
const report=(outcome='won')=>({schema:2,policy:'baseline-v1',limits:{maxRounds:16,maxActions:160},results:[{scenario:'a',seed:7,outcome,actions:10,shots:2,health:[100,80]}]});
test('paired comparison flags lost wins without treating them as engine errors',()=>{const r=compareReports(report(),report('failed'));assert.equal(r.status,'compared');assert.deepEqual(r.alerts[0].flags,['lost-win']);});
test('comparison refuses different cohorts and policies',()=>{const b=report();b.results[0].seed=8;assert.equal(compareReports(report(),b).status,'incomparable');assert.equal(compareReports(report(),{...report(),policy:'v2'}).status,'incomparable');assert.equal(compareReports(report(),{...report(),limits:{maxRounds:8,maxActions:160}}).status,'incomparable');});
test('unchanged results have no alerts',()=>assert.deepEqual(compareReports(report(),report()).alerts,[]));
