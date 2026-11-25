import test from 'node:test';import assert from 'node:assert/strict';import {missionReport,bestScore} from '../src/report.js';
const state={phase:'won',agents:[{hp:100},{hp:100}],time:25,compromised:false,playerShots:0,neutralized:0,alert:.15};
test('clean extraction ranks above a faster compromised extraction',()=>{const a=missionReport(state),b=missionReport({...state,time:2,compromised:true,playerShots:2});assert.equal(a.rank,'S');assert.ok(a.score>b.score);assert.equal(a.peak,15);assert.equal(b.clean,false);});
test('damage lowers score and failures cannot improve a record',()=>{const a=missionReport(state),b=missionReport({...state,agents:[{hp:60},{hp:100}]});assert.ok(a.score>b.score);assert.equal(missionReport({...state,phase:'active'}),null);const fail=missionReport({...state,phase:'failed'});assert.equal(fail.score,0);assert.equal(bestScore(900,fail),900);assert.equal(bestScore(NaN,a),a.score);assert.equal(bestScore(a.score+1,a),a.score+1);});


test('secondary distinction requires extraction and never changes the original score',()=>{
 const base=missionReport(state),secured=missionReport({...state,intel:{collected:true}}),skipped=missionReport({...state,intel:{collected:false}}),failed=missionReport({...state,phase:'failed',intel:{collected:true}});
 assert.equal(base.intelAvailable,false);assert.equal(secured.intelSecured,true);assert.equal(skipped.intelSecured,false);assert.equal(failed.intelSecured,false);
 assert.equal(secured.score,base.score);assert.equal(skipped.score,base.score);assert.equal(secured.rank,base.rank);
});
