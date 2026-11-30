import test from 'node:test';
import assert from 'node:assert/strict';
import {briefingRouteEstimate,briefingRouteLabel,briefingSummary} from '../src/briefingView.js';
import {facilityScenario} from '../src/facilityCatalog.js';
import {makeOperation} from '../src/operation.js';
test('recon estimates actual map size and geometry-only route for authored and generated facilities',()=>{
 for(const sim of [makeOperation(0),...['facility-v1-42','facility-v2-42','facility-v2-99'].map(id=>facilityScenario(id).make({mode:'turns'}))]){
  const expected=sim.path(sim.exit,sim.objective);
  assert.ok(expected?.length);
  assert.deepEqual(briefingRouteEstimate(sim),{width:sim.w,height:sim.h,steps:expected.length-1});
  assert.ok(briefingSummary(sim).intel.includes(briefingRouteLabel(sim)));
  assert.match(briefingRouteLabel(sim),/puertas transitables/);
  const old=briefingRouteEstimate(sim);
  for(const a of [...sim.state.agents,...sim.state.guards]){a.x+=.1;a.y+=.1;}
  assert.deepEqual(briefingRouteEstimate(sim),old);
 }
});
test('route estimation caches repeated refreshes and invalidates on endpoint changes',()=>{
 let calls=0;
 const sim={w:20,h:10,exit:{x:1.5,y:1.5},objective:{x:2.5,y:1.5},path:(a,b)=>{calls++;return [a,b];}};
 assert.equal(briefingRouteEstimate(sim).steps,1);
 for(let i=0;i<20;i++)briefingRouteLabel(sim);
 assert.equal(calls,1);
 sim.objective.x=3.5;briefingRouteEstimate(sim);assert.equal(calls,2);
 sim.objective.x=4.5;sim.path=()=>null;
 assert.equal(briefingRouteEstimate(sim).steps,null);
 assert.doesNotMatch(briefingRouteLabel(sim),/Ruta mínima/);
});
