import test from 'node:test';
import assert from 'node:assert/strict';
import {missionContract,contractOutcome} from '../src/contracts.js';
import {makeOperation} from '../src/operation.js';
import {missionReport} from '../src/report.js';
const fake=(code,intel=true)=>({scenario:'black-envelope',operation:{code},state:{intel:intel?{collected:true}:null,security:{alarms:[{}]},agents:[{hp:100},{hp:100}]}});
test('contracts are deterministic, varied and compatible with available objectives',()=>{
 const ids=new Set();
 for(let code=1000;code<1040;code++){
  const sim=fake(code),c=missionContract(sim);ids.add(c.id);
  sim.state.mode='turns';assert.deepEqual(missionContract(sim),c);
  sim.state.mode='realtime';sim.state.intel.collected=false;assert.deepEqual(missionContract(sim),c);
  assert.notEqual(missionContract(fake(code,false)).id,'discreet-intel');
 }
 assert.equal(ids.size,4);
 const a=makeOperation(4821,{mode:'turns'}),b=makeOperation(4821,{mode:'realtime'});
 assert.deepEqual(missionContract(a),missionContract(b));
});
test('contracts require successful extraction and their actual conditions',()=>{
 const report={success:true,shots:0,neutralized:0,intelSecured:true,alarm:false};
 const bad={'silent-extraction':{shots:1},'standing-team':{},'discreet-intel':{alarm:true},pacifist:{neutralized:1}};
 const seen=new Set();
 for(let code=1000;code<1040;code++){
  const sim=fake(code),c=missionContract(sim);
  if(seen.has(c.id))continue;seen.add(c.id);
  assert.equal(contractOutcome(sim,null),null);
  assert.equal(contractOutcome(sim,report).fulfilled,true);
  assert.equal(contractOutcome(sim,{...report,success:false}).fulfilled,false);
  if(c.id==='standing-team')sim.state.agents[0]={hp:0,downed:true};
  assert.equal(contractOutcome(sim,{...report,...bad[c.id]}).fulfilled,false);
 }
 assert.equal(seen.size,4);
 const actual=makeOperation(0);actual.state.phase='won';
 assert.equal(contractOutcome(actual,missionReport(actual.state)).fulfilled,true);
});
test('a job about putting people down never asks for clean hands on the side',async()=>{
 const {wantsHarm}=await import('../src/contracts.js'),{SIDE_JOBS}=await import('../src/mercenarySideJobs.js');
 assert.ok(SIDE_JOBS.filter(j=>j.showdown||j.requiresNeutralized).every(wantsHarm));assert.ok(!wantsHarm(null)&&!wantsHarm(SIDE_JOBS.find(j=>j.id==='rook-docks')));
 for(let code=1000;code<1060;code++)assert.ok(!['pacifist','silent-extraction'].includes(missionContract({...fake(code),rough:true}).id));
});
