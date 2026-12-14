import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {guardSightAtDestination} from '../src/guardKnowledge.js';

function setup(){
 const sim=makeSim(MAP,{mode:'turns'}),guard=sim.state.guards[0];
 Object.assign(guard,{x:5.5,y:4.5,angle:Math.PI});
 sim.state.guards=[guard];
 return {sim,guard,agent:sim.state.agents[0]};
}

test('destination sight uses the exact guard detection rules without moving an operative',()=>{
 const {sim,guard,agent}=setup(),destination={x:2.5,y:4.5};
 const before=JSON.stringify(sim.snapshot());
 assert.equal(sim.sees(guard,agent),false);
 assert.equal(guardSightAtDestination(sim,destination,[guard]),1);
 assert.equal(guardSightAtDestination(sim,destination,[]),0,'unobserved guards do not leak into the public preview');
 assert.equal(JSON.stringify(sim.snapshot()),before);
 agent.disguised=true;
 assert.equal(guardSightAtDestination(sim,destination,[guard]),0);
 sim.state.carrier=0;
 assert.equal(guardSightAtDestination(sim,destination,[guard]),1,'carrying the dossier breaks disguise');
 agent.disguised=false;sim.state.carrier=null;agent.hidden=0;
 assert.equal(guardSightAtDestination(sim,destination,[guard]),1,'moving out of a cabinet reveals the operative');
 sim.state.smokes.push({x:4,y:4.5,r:.5,left:3,total:3,born:0});
 assert.equal(guardSightAtDestination(sim,destination,[guard]),0,'smoke blocks the same sight line');
});

test('crouching in a dark destination reduces guard reach',()=>{
 const {sim,guard,agent}=setup(),destination={x:2,y:4.5};
 assert.equal(guardSightAtDestination(sim,destination,[guard]),1);
 agent.crouch=true;
 assert.equal(guardSightAtDestination(sim,destination,[guard]),0);
 sim.endTurn();
 assert.equal(guardSightAtDestination(sim,destination,[guard]),null,'no move preview during the enemy phase');
});
