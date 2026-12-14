import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {cameraSightAtDestination} from '../src/guardKnowledge.js';

const map=['##########','#........#','#........#','#........#','#........#','#........#','##########'];
function setup(){
 const sim=makeSim(map,{mode:'turns',patrols:[[[8,5]]],security:{sensors:[{id:'camera',x:5.5,y:3.5,angle:Math.PI,sweep:0,period:4,arc:.42,range:4}],breakers:[{id:'cut',x:1.5,y:1.5,zones:['concrete']}]}});
 return {sim,camera:sim.state.security.sensors[0],agent:sim.state.agents[0],destination:{x:2.5,y:3.5}};
}

test('destination camera preview shares range, smoke, disguise and power rules without changing state',()=>{
 const {sim,camera,agent,destination}=setup(),before=JSON.stringify(sim.snapshot());
 assert.equal(cameraSightAtDestination(sim,destination),1);
 assert.equal(JSON.stringify(sim.snapshot()),before);
 agent.crouch=true;
 assert.equal(cameraSightAtDestination(sim,destination),0);
 agent.crouch=false;agent.disguised=true;
 assert.equal(cameraSightAtDestination(sim,destination),0);
 agent.dragging=0;
 assert.equal(cameraSightAtDestination(sim,destination),1,'dragging a body breaks the disguise');
 agent.dragging=null;
 sim.state.carrier=0;
 assert.equal(cameraSightAtDestination(sim,destination),1,'the dossier exposes a disguised carrier');
 sim.state.carrier=null;agent.disguised=false;agent.hidden=0;
 assert.equal(cameraSightAtDestination(sim,destination),1,'moving leaves the hiding place');
 sim.state.smokes.push({x:4,y:3.5,r:.5,left:3,total:3,born:0});
 assert.equal(cameraSightAtDestination(sim,destination),0);
 sim.state.smokes=[];camera.jamRounds=1;
 assert.equal(cameraSightAtDestination(sim,destination),0);
 camera.jamRounds=0;camera.active=false;
 assert.equal(cameraSightAtDestination(sim,destination),0);
});

test('camera sweep and disabled power affect current destination warning',()=>{
 const {sim,camera,destination}=setup();
 camera.sweep=1;sim.state.time=1;
 assert.equal(cameraSightAtDestination(sim,destination),0);
 sim.state.time=0;
 assert.equal(cameraSightAtDestination(sim,destination),1);
 sim.state.security.breakers[0].hacked=true;
 assert.equal(cameraSightAtDestination(sim,destination),0);
 sim.endTurn();
 assert.equal(cameraSightAtDestination(sim,destination),null);
});
