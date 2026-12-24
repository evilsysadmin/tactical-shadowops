import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseCover} from '../src/findCover.js';
import {makeGeometry} from '../src/geometry.js';

test('cover choices improve protection against observed threats and avoid regressions',()=>{
 const geometry=makeGeometry(8,8,[{x:3,y:3,w:1,h:1}]);
 const agent={x:5.5,y:4.2},threat={x:1,y:4.2};
 const covered={x:4.5,y:4.2,cost:2,distance:2};
 const exposed={x:6,y:4.2,cost:1,distance:1};
 assert.equal(chooseCover(geometry,agent,[],[covered]),null);
 assert.equal(chooseCover(geometry,agent,[threat],[exposed]),null);
 assert.deepEqual(chooseCover(geometry,agent,[threat],[exposed,covered]),{...covered,improvement:1,cover:'partial'});
});

test('cover recommendation is read-only and its order uses the real movement planner',async()=>{
 const {makeSim,MAP}=await import('../src/sim.js');
 for(const mode of ['turns','realtime']){
  const sim=makeSim(MAP,{mode}),agent=sim.state.agents[0],guard=sim.state.guards[0];
  Object.assign(agent,{x:1.5,y:1.5});Object.assign(guard,{x:3.5,y:1.5});
  assert.deepEqual(sim.previewFindCover([]),{ok:false,reason:'no-threat'});
  const before=JSON.stringify(sim.state),plan=sim.previewFindCover([guard]);
  assert.ok(plan.ok);assert.equal(JSON.stringify(sim.state),before);
  const ap=agent.ap;assert.ok(sim.findCover([guard]));
  assert.deepEqual(agent.route.at(-1),{x:plan.x,y:plan.y});
  if(mode==='turns')assert.equal(agent.ap,ap-plan.cost);
 }
});
