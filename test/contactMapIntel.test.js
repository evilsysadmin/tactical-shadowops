import test from 'node:test';
import assert from 'node:assert/strict';
import {trustedContactMapMarkers,drawBriefingMap} from '../src/briefingView.js';
import {missionContract} from '../src/contracts.js';
import {makeOperation} from '../src/operation.js';
const trusted=id=>({[id]:{attempts:3,fulfilled:3,streak:3}});
const scenarios=()=>{
 const result=new Map();
 for(let code=1000;code<1040;code++){
  const sim={scenario:'black-envelope',operation:{code},w:20,h:20,state:{agents:[],intel:{},guards:[{x:1,y:2}],security:{locks:[{x:4,y:6}],terminals:[{x:8.5,y:9.5}],alarms:[{x:2.5,y:3.5}],sensors:[{x:10.5,y:11.5}]}}};
  result.set(missionContract(sim).id,sim);
 }
 return result;
};
test('reserved map markers show only the assigned trusted contact static devices',()=>{
 const expected={'silent-extraction':[],'standing-team':[{x:4.5,y:6.5,label:'Cerradura'}],'discreet-intel':[{x:8.5,y:9.5,label:'Terminal'},{x:2.5,y:3.5,label:'Alarma'}],pacifist:[{x:10.5,y:11.5,label:'Sensor'}]};
 const sims=scenarios();assert.equal(sims.size,4);
 for(const [id,sim] of sims){
  assert.deepEqual(trustedContactMapMarkers(sim,{}),[]);
  assert.deepEqual(trustedContactMapMarkers(sim,trusted(id)),expected[id]);
  assert.deepEqual(trustedContactMapMarkers(sim,trusted(id==='pacifist'?'standing-team':'pacifist')),[]);
  assert.deepEqual(trustedContactMapMarkers(sim,{[id]:{attempts:4,fulfilled:3,streak:0}}),[]);
 }
 const sim=sims.get('pacifist');sim.state.security.sensors.push(null,{x:NaN,y:2},{x:20,y:2});
 assert.deepEqual(trustedContactMapMarkers(sim,trusted('pacifist')),expected.pacifist);
});
test('the actual briefing map adds static device labels only with trust',()=>{
 let sim,id;
 for(let code=1000;code<1040;code++){sim=makeOperation(code);id=missionContract(sim).id;if(id==='discreet-intel'&&sim.state.security.terminals.length)break;}
 assert.equal(id,'discreet-intel');
 const trace=record=>{
  const labels=[];
  const ctx=new Proxy({},{get(_t,k){if(k==='measureText')return t=>({width:t.length*6});if(k==='fillText')return t=>labels.push(t);return ()=>{};},set(){return true;}});
  assert.ok(drawBriefingMap({clientWidth:640,getContext:()=>ctx},sim,record));return labels;
 };
 assert.ok(!trace({}).includes('Terminal'));
 assert.ok(trace(trusted(id)).includes('Terminal'));
 assert.ok(trace(trusted(id)).includes('OBJETIVO'));
});
