import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {applyMission,operativeCareer,readCareer,writeCareer,JOURNAL_LIMIT,difficultyServiceSummary} from '../src/career.js';
test('journal records completed missions chronologically and individual rank gains',()=>{
 const s=makeSim(MAP,{mode:'turns'});
 const initial={Vega:{xp:95,missions:5}};
 assert.deepEqual(applyMission(initial,s.state,missionReport(s.state),'Black Envelope').gains,[]);
 s.state.phase='failed';
 const first=applyMission(initial,s.state,missionReport(s.state),'Black Envelope').career;
 assert.deepEqual(first.Vega.journal,[{operation:'Black Envelope',mode:'turns',mission:6,success:false,clean:false,xp:10,rank:'Agente',promoted:true,decorations:[],standingExtraction:false}]);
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


test('difficulty career records count explicit finished settings, preserve separate best scores and leave legacy unknown',()=>{
 const s=makeSim(MAP);let record={Vega:{missions:42,successes:20}};
 const commit=(difficulty,phase='won',time=20)=>{s.state.difficulty=difficulty;s.state.phase=phase;s.state.time=time;record=applyMission(record,s.state,missionReport(s.state),'Helix').career;};
 assert.deepEqual(difficultyServiceSummary(operativeCareer(record,'Vega')),[]);
 commit(undefined);commit('high-alert,unknown');assert.deepEqual(difficultyServiceSummary(record.Vega),[]);
 commit('standard');commit('scarce-resources,high-alert');const best=record.Vega.difficultyRecords['high-alert,scarce-resources'].bestScore;
 commit('high-alert,scarce-resources','won',60);commit('scarce-resources,high-alert','failed');
 assert.deepEqual(record.Vega.difficultyRecords['high-alert,scarce-resources'],{attempts:3,successes:2,bestScore:best});
 assert.equal(record.Echo.difficultyRecords.standard.successes,1);
 assert.equal(record.Vega.journal[0].difficulty,'high-alert,scarce-resources');assert.equal(record.Vega.journal.at(-1).difficulty,undefined);
 assert.equal(difficultyServiceSummary(record.Vega)[0].modifiers,2);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCareer(storage,record));assert.deepEqual(readCareer(storage),record);
 const malformed=operativeCareer({Vega:{difficultyRecords:{unknown:{attempts:8,successes:8},standard:{attempts:2,successes:8,bestScore:-1},'scarce-resources':{attempts:3,successes:0,bestScore:100}}}},'Vega');
 assert.deepEqual(malformed.difficultyRecords,{standard:{attempts:2,successes:2,bestScore:0},'scarce-resources':{attempts:3,successes:0,bestScore:0}});
});

test('confirmed withdrawal records the actual casualties and survivors in the persistent service journal',()=>{
 for(const mode of ['turns','realtime']){
  const sim=makeSim(MAP,{mode});
  sim.state.agents[0].hp=0;sim.state.agents[0].downed=true;sim.state.playerShots=2;
  const before=JSON.stringify(sim.state.agents.map(a=>a.loadout));
  assert.equal(sim.abortMission(),true);assert.equal(sim.abortMission(),false);assert.equal(sim.undo(),false);
  assert.equal(sim.state.phase,'failed');assert.equal(sim.state.paused,true);
  const report=missionReport(sim.state);assert.equal(report.success,false);assert.equal(report.aborted,true);
  assert.equal(report.score,0);assert.equal(report.intelSecured,false);assert.deepEqual(report.casualties,['Vega']);assert.deepEqual(report.survivors,['Echo']);
  assert.equal(JSON.stringify(sim.state.agents.map(a=>a.loadout)),before);assert.equal(report.shots,2);
  const {career}=applyMission({},sim.state,report,'Black Envelope');
  let value;const storage={setItem:(_k,v)=>value=v,getItem:()=>value};assert.ok(writeCareer(storage,career));
  const saved=readCareer(storage);assert.equal(saved.Vega.journal[0].aborted,true);assert.equal(saved.Vega.journal[0].casualty,true);
  assert.equal(saved.Echo.journal[0].casualty,false);assert.equal(saved.Echo.successes,0);
 }
});
test('withdrawal with all operatives alive has no casualties and cannot overwrite a completed operation',()=>{
 const sim=makeSim(MAP);assert.ok(sim.abortMission());const report=missionReport(sim.state);assert.deepEqual(report.casualties,[]);assert.deepEqual(report.survivors,['Vega','Echo']);
 const won=makeSim(MAP);won.state.phase='won';assert.equal(won.abortMission(),false);assert.equal(won.state.phase,'won');
});

test('withdrawal lifetime totals survive journal eviction and storage round trips',()=>{
 let career={};for(let i=0;i<JOURNAL_LIMIT+5;i++){
  const sim=makeSim(MAP,{mode:'turns'});if(i===0)sim.state.agents[0].hp=0;
  assert.ok(sim.abortMission());career=applyMission(career,sim.state,missionReport(sim.state),'Retirada '+i).career;
 }
 assert.equal(career.Vega.withdrawals,JOURNAL_LIMIT+5);assert.equal(career.Vega.withdrawalCasualties,1);
 assert.equal(career.Echo.withdrawalCasualties,0);assert.equal(career.Vega.journal.some(e=>e.casualty),false);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};assert.ok(writeCareer(storage,career));assert.deepEqual(readCareer(storage),career);
});
test('legacy withdrawal totals recover only explicitly recorded events and never infer unknown casualty status',()=>{
 const sim=makeSim(MAP);sim.state.agents[0].hp=0;sim.abortMission();
 const {career}=applyMission({},sim.state,missionReport(sim.state),'Legacy');
 const entry={...career.Vega,missions:12};delete entry.withdrawals;delete entry.withdrawalCasualties;
 const restored=operativeCareer({Vega:entry},'Vega');assert.equal(restored.withdrawals,1);assert.equal(restored.withdrawalCasualties,1);
 delete entry.journal[0].casualty;
 const unknown=operativeCareer({Vega:entry},'Vega');assert.equal(unknown.withdrawals,1);assert.equal(unknown.withdrawalCasualties,0);assert.equal(unknown.journal[0].casualty,undefined);
 assert.equal(operativeCareer({Vega:{missions:99}},'Vega').withdrawals,0);
 const malformed=operativeCareer({Vega:{missions:3,withdrawals:99,withdrawalCasualties:98}},'Vega');assert.equal(malformed.withdrawals,3);assert.equal(malformed.withdrawalCasualties,3);
});
