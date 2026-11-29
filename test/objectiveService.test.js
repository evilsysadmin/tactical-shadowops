import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,operativeCareer,serviceDecorations,readCareer,writeCareer} from '../src/career.js';
import {missionReport} from '../src/report.js';
const run=(career,carrier=0,phase='won')=>{
 const s={phase,carrier,mode:'turns',time:30,agents:[{name:'Vega',hp:100},{name:'Echo',hp:100}],compromised:false,playerShots:0,neutralized:0,alert:0};
 return applyMission(career,s,missionReport(s),'Black Envelope');
};
test('objective extraction credit follows the actual carrier and grants a permanent distinction once',()=>{
 const initial={Vega:{objectiveExtractions:4},Echo:{objectiveExtractions:2}};
 const {career,gains}=run(initial);
 assert.equal(career.Vega.objectiveExtractions,5);
 assert.equal(career.Echo.objectiveExtractions,2);
 assert.equal(initial.Vega.objectiveExtractions,4);
 assert.ok(gains[0].decorations.some(d=>d.id==='objective-service'));
 assert.ok(!gains[1].decorations.some(d=>d.id==='objective-service'));
 assert.ok(career.Vega.journal[0].decorations.includes('objective-service'));
 const next=run(career,1).career;
 assert.equal(next.Echo.objectiveExtractions,3);
 assert.equal(next.Vega.objectiveExtractions,5);
 assert.ok(!run(next).gains[0].decorations.some(d=>d.id==='objective-service'));
 let value;const storage={setItem:(_k,v)=>value=v,getItem:()=>value};
 assert.ok(writeCareer(storage,next));
 assert.deepEqual(readCareer(storage),next);
 assert.ok(serviceDecorations(readCareer(storage).Vega).some(d=>d.id==='objective-service'));
});
test('failed and active missions, absent carriers and legacy records never fabricate objective extraction credit',()=>{
 for(const carrier of [null,undefined,-1,2,'0'])assert.equal(run({},carrier===undefined?null:carrier).career.Vega.objectiveExtractions,0);
 assert.equal(run({},0,'failed').career.Vega.objectiveExtractions,0);
 assert.deepEqual(run({},0,'active').gains,[]);
 assert.equal(operativeCareer({Vega:{successes:20}},'Vega').objectiveExtractions,0);
 for(const objectiveExtractions of [-1,1.5,'5'])assert.equal(operativeCareer({Vega:{objectiveExtractions}},'Vega').objectiveExtractions,0);
});
