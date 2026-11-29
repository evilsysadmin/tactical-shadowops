import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,operativeCareer,serviceDecorations,readCareer,writeCareer} from '../src/career.js';
import {missionReport} from '../src/report.js';
const run=(career,phase='won',downed=false)=>{
 const s={phase,mode:'turns',time:30,agents:[{name:'Vega',hp:downed?0:100,downed},{name:'Echo',hp:100}],compromised:false,playerShots:0,neutralized:0,alert:0};
 return applyMission(career,s,missionReport(s),'Black Envelope');
};
test('standing extraction streak is individual, resets on failure and preserves the record',()=>{
 const initial={Vega:{successes:2,standingStreak:2,bestStandingStreak:2}};
 const first=run(initial);
 assert.equal(first.career.Vega.standingStreak,3);
 assert.equal(first.career.Echo.standingStreak,1);
 assert.ok(first.gains[0].decorations.some(d=>d.id==='reliable-service'));
 assert.ok(first.career.Vega.journal[0].decorations.includes('reliable-service'));
 assert.equal(initial.Vega.standingStreak,2);
 const down=run(first.career,'won',true).career;
 assert.equal(down.Vega.standingStreak,0);
 assert.equal(down.Vega.bestStandingStreak,3);
 assert.equal(down.Echo.standingStreak,2);
 const failed=run(down,'failed').career;
 assert.equal(failed.Echo.standingStreak,0);
 assert.ok(serviceDecorations(failed.Vega).some(d=>d.id==='reliable-service'));
 let value;const store={setItem:(_k,v)=>value=v,getItem:()=>value};
 assert.ok(writeCareer(store,failed));
 assert.deepEqual(readCareer(store),failed);
 assert.ok(!run(readCareer(store)).gains[0].decorations.some(d=>d.id==='reliable-service'));
});
test('legacy and malformed streak records are bounded by successful missions',()=>{
 assert.equal(operativeCareer({Vega:{successes:9}},'Vega').bestStandingStreak,0);
 const a=operativeCareer({Vega:{successes:2,standingStreak:10,bestStandingStreak:-1}},'Vega');
 assert.equal(a.standingStreak,2);assert.equal(a.bestStandingStreak,2);
 assert.deepEqual(run({},'active').gains,[]);
});
