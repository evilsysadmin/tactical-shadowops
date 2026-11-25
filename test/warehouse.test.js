import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP} from '../src/sim.js';
import {makeOperation} from '../src/operation.js';
import {WAREHOUSE_MAP,WAREHOUSE_FURNITURE,WAREHOUSE_PATROLS,WAREHOUSE_ID,makeWarehouse} from '../src/warehouse.js';
test('warehouse is a distinct rectangular scenario with explicit geometry',()=>{
 assert.equal(WAREHOUSE_MAP.length,13);
 assert.ok(WAREHOUSE_MAP.every(row=>row.length===20));
 assert.notDeepEqual(WAREHOUSE_MAP,MAP);
 const s=makeWarehouse();assert.equal(s.scenario,WAREHOUSE_ID);
 assert.equal(s.geometry.obstacles.filter(o=>o.kind==='furniture').length,WAREHOUSE_FURNITURE.length);
 for(const p of WAREHOUSE_FURNITURE){assert.equal(s.cell(p.x,p.y),'F');assert.ok(s.geometry.blocked(p.x+.5,p.y+.5,'navigation'));}
 assert.equal(s.doors.size,3);
 for(const loop of WAREHOUSE_PATROLS)for(const [x,y] of loop)assert.ok(s.geometry.clearTravel({x:x+.5,y:y+.5},{x:x+.5,y:y+.5}));
});
test('warehouse has safe insertion and reachable objectives in both modes',()=>{
 for(const mode of ['realtime','turns']){
  const s=makeWarehouse({mode});assert.equal(s.state.mode,mode);
  for(const a of s.state.agents){assert.ok(s.geometry.clearTravel(a,a));assert.ok(s.path(a,s.objective)?.length>1);}
  assert.ok(s.path(s.objective,s.exit)?.length>1);
  assert.deepEqual(s.objective,{x:17.5,y:10.5});
 }
 const s=makeWarehouse();s.state.paused=false;
 for(let i=0;i<50;i++){s.tick(.1);assert.ok(s.state.agents.every(a=>a.exposure===0&&a.hp===100));}
});
test('warehouse can be completed with real navigation and classic remains unchanged',()=>{
 const s=makeWarehouse();s.state.guards=[];s.select(0);
 assert.ok(s.order(s.objective.x,s.objective.y));s.state.paused=false;
 for(let i=0;i<900&&s.state.carrier===null;i++)s.tick(.1);
 assert.equal(s.state.carrier,0);s.select(-1);assert.ok(s.order(s.exit.x,s.exit.y));
 for(let i=0;i<900&&s.state.phase==='active';i++)s.tick(.1);
 assert.equal(s.state.phase,'won');
 assert.equal(makeOperation(0).scenario,undefined);assert.deepEqual(makeOperation(0).objective,{x:15.5,y:2.5});
});
