import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {bodiesInReach,needsBodyChoice} from '../src/bodyPicker.js';

function scene(){
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0];a.x=2.5;a.y=2.5;
 sim.state.guards.forEach((g,i)=>{if(i<2){g.hp=0;g.x=2.5+i*.4;g.y=2.9;g.route=[];}else{g.x=20;g.y=10;}});
 return {sim,a};
}
test('only bodies within reach are offered, and one body needs no question',()=>{
 const {sim,a}=scene();
 assert.deepEqual(bodiesInReach(sim,0).map(b=>[b.index,b.state,b.ok]),[[0,'fresh',true],[1,'fresh',true]]);
 assert.equal(needsBodyChoice(bodiesInReach(sim,0)),true);
 sim.state.guards[1].x=14;assert.equal(needsBodyChoice(bodiesInReach(sim,0)),false);
 a.x=10;assert.deepEqual(bodiesInReach(sim,0),[]);
});
test('an emptied body stays in sight, marked and out of play',()=>{
 const {sim}=scene(),g=sim.state.guards[0];
 g.searched=true;g.remainingLoot=[];g.inventory={equipment:[],rounds:0,keycards:0,medkits:0};
 const bodies=bodiesInReach(sim,0);
 assert.deepEqual(bodies.map(b=>[b.state,b.ok]),[['empty',false],['fresh',true]]);
 assert.equal(needsBodyChoice(bodies),true);
 g.inventory.rounds=4;assert.equal(bodiesInReach(sim,0)[0].state,'partial');
 const h=sim.state.guards[1];g.inventory.rounds=0;h.searched=true;h.remainingLoot=[];h.inventory={equipment:[],rounds:0,keycards:0,medkits:0};
 assert.equal(needsBodyChoice(bodiesInReach(sim,0)),false);
});
