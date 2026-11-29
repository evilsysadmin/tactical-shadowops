import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMission,operativeReputation,readCareer,writeCareer,operativeCareer} from '../src/career.js';
import {missionReport} from '../src/report.js';
import {makeOperation} from '../src/operation.js';
import {briefingSummary} from '../src/briefingView.js';
function finish(career,phase='won',downed=false){
 const state={phase,mode:'turns',time:30,agents:[{name:'Vega',hp:downed?0:100,downed},{name:'Echo',hp:100}],compromised:false,playerShots:0,neutralized:0,alert:0};
 return applyMission(career,state,missionReport(state),'Black Envelope').career;
}
test('recent reputation reflects personal standing outcomes and can recover without altering rank rules',()=>{
 let career={};
 for(let i=0;i<4;i++)career=finish(career);
 assert.equal(operativeReputation(career.Vega),null);
 career=finish(career,'won',true);
 assert.deepEqual(operativeReputation(career.Vega),{successes:4,attempts:5,label:'Fiabilidad alta'});
 assert.equal(operativeReputation(career.Echo).successes,5);
 for(let i=0;i<3;i++)career=finish(career,'failed');
 assert.deepEqual(operativeReputation(career.Vega),{successes:1,attempts:5,label:'Fiabilidad baja'});
 assert.deepEqual(operativeReputation(career.Echo),{successes:2,attempts:5,label:'Fiabilidad irregular'});
 for(let i=0;i<5;i++)career=finish(career);
 assert.equal(operativeReputation(career.Vega).successes,5);
 assert.match(briefingSummary(makeOperation(0),career).service[0],/Fiabilidad alta \(5\/5 en pie\)/);
 let value;const store={setItem:(_k,v)=>value=v,getItem:()=>value};
 assert.ok(writeCareer(store,career));
 assert.deepEqual(operativeReputation(readCareer(store).Vega),operativeReputation(career.Vega));
});
test('legacy and malformed standing facts do not fabricate reputation',()=>{
 let career={};for(let i=0;i<5;i++)career=finish(career);
 const legacy=structuredClone(career.Vega);delete legacy.journal[2].standingExtraction;
 assert.equal(operativeReputation(legacy),null);
 legacy.journal[2].standingExtraction='true';
 assert.equal(operativeReputation(legacy),null);
 legacy.journal[2].standingExtraction=true;legacy.journal[2].success=false;
 assert.equal(operativeCareer({Vega:legacy},'Vega').journal[2].standingExtraction,false);
 assert.equal(operativeReputation(legacy).successes,4);
});
