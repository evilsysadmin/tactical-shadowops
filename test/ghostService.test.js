import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,operativeCareer,readCareer,writeCareer,serviceDecorations} from '../src/career.js';
import {missionReport} from '../src/report.js';
const state=over=>({phase:'won',mode:'turns',time:30,agents:[{name:'Vega',hp:100},{name:'Echo',hp:100}],compromised:false,playerShots:0,neutralized:0,alert:0,...over});
const run=(career,over)=>{const s=state(over);return applyMission(career,s,missionReport(s),'Black Envelope');};
test('ghost service is tracked separately from clean service and unlocks once',()=>{
 const initial={Vega:{clean:4,ghostExtractions:4},Echo:{clean:15}};
 const {career,gains}=run(initial);
 assert.equal(career.Vega.ghostExtractions,5);
 assert.equal(career.Echo.ghostExtractions,1);
 assert.equal(initial.Vega.ghostExtractions,4);
 assert.ok(gains[0].decorations.some(d=>d.id==='ghost-service'));
 assert.ok(!gains[1].decorations.some(d=>d.id==='ghost-service'));
 assert.ok(career.Vega.journal[0].decorations.includes('ghost-service'));
 assert.ok(!run(career).gains[0].decorations.some(d=>d.id==='ghost-service'));
 let value;const storage={setItem:(_k,v)=>value=v,getItem:()=>value};
 assert.ok(writeCareer(storage,career));
 assert.equal(readCareer(storage).Vega.ghostExtractions,5);
 assert.ok(serviceDecorations(readCareer(storage).Vega).some(d=>d.id==='ghost-service'));
});
test('legacy clean runs do not imply ghost extractions; failures, alarms and discoveries never count',()=>{
 assert.equal(operativeCareer({Vega:{clean:20}},'Vega').ghostExtractions,0);
 for(const ghostExtractions of [-1,1.5,'5'])assert.equal(operativeCareer({Vega:{ghostExtractions}},'Vega').ghostExtractions,0);
 for(const over of [{phase:'failed'},{compromised:true},{playerShots:1},{bodiesFound:1},{lockdownEvents:1}]){
  assert.equal(run({},over).career.Vega.ghostExtractions,0);
 }
 assert.deepEqual(run({}, {phase:'active'}).gains,[]);
});
