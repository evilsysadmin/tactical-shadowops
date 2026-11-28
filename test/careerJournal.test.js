import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {applyMission,operativeCareer,readCareer,writeCareer,JOURNAL_LIMIT} from '../src/career.js';
test('journal records completed missions chronologically and individual rank gains',()=>{
 const s=makeSim(MAP,{mode:'turns'});
 const initial={Vega:{xp:95,missions:5}};
 assert.deepEqual(applyMission(initial,s.state,missionReport(s.state),'Black Envelope').gains,[]);
 s.state.phase='failed';
 const first=applyMission(initial,s.state,missionReport(s.state),'Black Envelope').career;
 assert.deepEqual(first.Vega.journal,[{operation:'Black Envelope',mode:'turns',mission:6,success:false,clean:false,xp:10,rank:'Agente',promoted:true,decorations:[]}]);
 assert.equal(first.Echo.journal[0].promoted,false);
 const second=makeSim(MAP);second.state.phase='won';
 const result=applyMission(first,second.state,missionReport(second.state),'Helix').career;
 assert.deepEqual(result.Vega.journal.map(e=>e.operation),['Helix','Black Envelope']);
 assert.equal(result.Vega.journal[0].success,true);
 assert.equal(result.Vega.journal[0].mode,'realtime');
 assert.equal(first.Vega.journal.length,1);
 let value;const storage={setItem:(_k,v)=>value=v,getItem:()=>value};
 assert.ok(writeCareer(storage,result));assert.deepEqual(readCareer(storage),result);
});
test('legacy or malformed journal entries are ignored and recent history remains bounded',()=>{
 assert.deepEqual(operativeCareer({Vega:{missions:42}},'Vega').journal,[]);
 const s=makeSim(MAP);s.state.phase='failed';
 let career={Vega:{missions:42,journal:[null,{operation:'fabricated'}]}};
 for(let i=0;i<JOURNAL_LIMIT+5;i++)career=applyMission(career,s.state,missionReport(s.state),'Operation '+i).career;
 assert.equal(career.Vega.journal.length,JOURNAL_LIMIT);
 assert.equal(career.Vega.journal[0].operation,'Operation '+(JOURNAL_LIMIT+4));
 assert.equal(career.Vega.journal.at(-1).operation,'Operation 5');
 assert.equal(career.Vega.missions,42+JOURNAL_LIMIT+5);
});

test('journal retains the decorations actually awarded in that operation',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.state.phase='failed';
 s.state.agents[0].record.revives=1;
 const {career}=applyMission({Vega:{revives:4}},s.state,missionReport(s.state),'Helix');
 assert.deepEqual(career.Vega.journal[0].decorations,['medical-service']);
 assert.deepEqual(career.Echo.journal[0].decorations,[]);
});
