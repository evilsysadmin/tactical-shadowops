import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {defaultInfiltrationPlan,entryPositions,routeForInfiltration,validInfiltrationPlan,applyInfiltrationPlan,pendingPlanWaypoint} from '../src/infiltrationPlan.js';

test('entries stay in the local clear deployment area, and the plan takes effect before sealing',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),plan=defaultInfiltrationPlan(sim);
 const candidate=entryPositions(sim,0).find(p=>Math.hypot(p.x-plan[1].entry.x,p.y-plan[1].entry.y)>.6&&p.x!==plan[0].entry.x);
 assert.ok(candidate);plan[0].entry=candidate;plan[0].crouch=true;plan[0].waypoint={x:5.5,y:2.5};
 assert.ok(routeForInfiltration(sim,candidate,plan[0].waypoint));assert.equal(validInfiltrationPlan(sim,plan),true);
 assert.equal(applyInfiltrationPlan(sim,plan),true);assert.equal(sim.state.agents[0].x,candidate.x);assert.equal(sim.state.agents[0].crouch,true);
 assert.equal(sim.state.agents[0].ap,sim.state.agents[0].apMax);assert.deepEqual(pendingPlanWaypoint(sim),plan[0].waypoint);
 sim.sealDeployment();assert.equal(applyInfiltrationPlan(sim,plan),false);
});
test('a plan cannot overlap operatives or jump to the objective',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),plan=defaultInfiltrationPlan(sim);
 plan[0].entry=sim.objective;assert.equal(validInfiltrationPlan(sim,plan),false);assert.equal(applyInfiltrationPlan(sim,plan),false);
 const shared=entryPositions(sim,0).find(a=>entryPositions(sim,1).some(b=>a.x===b.x&&a.y===b.y));assert.ok(shared);
 plan[0].entry=plan[1].entry=shared;assert.equal(validInfiltrationPlan(sim,plan),false);
});
