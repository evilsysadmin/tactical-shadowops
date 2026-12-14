import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';

function setup(independent=false){
 const sensor=(id,x,y)=>({id,x,y,angle:0,sweep:0,period:1,range:4,arc:.42});
 const s=makeSim(MAP,{mode:'realtime',patrols:[[[5,4]],[[6,4]]],security:{
  sensors:[sensor('first',11.5,4.5),independent?sensor('second',11.5,8.5):sensor('second',11.7,4.5)]
 }});
 Object.assign(s.state.agents[0],{x:12.5,y:4.5});
 Object.assign(s.state.agents[1],independent?{x:12.5,y:8.5}:{x:1.5,y:1.5});
 s.state.paused=false;
 return s;
}
test('overlapping camera contacts dispatch one patrol while both sensors retain exposure',()=>{
 const s=setup();s.tick(.1);
 assert.equal(s.state.security.sensors.every(c=>c.alerted),true);
 assert.equal(s.state.guards.filter(g=>g.mode==='investigate').length,1);
 assert.equal(s.state.guards.filter(g=>g.mode==='patrol').length,1);
 assert.ok(s.state.agents[0].exposure>0);
 assert.match(s.state.events.map(e=>e.msg).join('|'),/zona ya está siendo investigada/);
});
test('separate camera contacts receive separate patrol assignments',()=>{
 const s=setup(true);s.tick(.1);
 assert.equal(s.state.security.sensors.every(c=>c.alerted),true);
 const assigned=s.state.guards.filter(g=>g.mode==='investigate');
 assert.equal(assigned.length,2);
 assert.deepEqual(assigned.map(g=>g.lastSeen.y).sort((a,b)=>a-b),[4.5,8.5]);
});
