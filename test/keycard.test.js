import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP,SEARCH_ROUNDS} from '../src/sim.js';
import {scenarioById} from '../src/scenarios.js';
const makeConsulate=({mode})=>scenarioById('consulate-v1').make({mode});
const toPlayer=s=>{for(let i=0;i<200&&s.state.turn.stage!=='player';i++)s.tick(.05);};
function downedNext(s){const a=s.state.agents[0],g=s.state.guards[0];g.hp=0;g.mode='down';g.route=[];g.x=a.x+.8;g.y=a.y;return g;}
test('searching a body yields a keycard and spare rounds, once',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();s.select(0);const a=s.state.agents[0],g=downedNext(s),reserve=a.loadout.reserve;
 const plan=s.previewSearch(0);assert.equal(plan.ok,true);assert.equal(plan.ap,1);assert.equal(plan.keycard,true);
 assert.equal(s.searchBody(0),true);assert.equal(g.searched,true);assert.equal(s.state.keycards,1);assert.equal(a.loadout.reserve,reserve+SEARCH_ROUNDS);assert.equal(a.ap,5);
 assert.equal(s.previewSearch(0).reason,'none');assert.equal(s.searchBody(0),false);
});
test('no body in reach, or short on AP, cannot search',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();assert.equal(s.previewSearch(0).reason,'none');
 downedNext(s);s.state.agents[0].ap=0;assert.equal(s.previewSearch(0).reason,'budget');
});
test('a keycard opens an electronic lock instantly for one AP',()=>{
 for(const withCard of [false,true]){
  const s=makeConsulate({mode:'turns'});s.sealDeployment();const lock=s.state.security.locks[0],door=[...s.doors.values()].find(d=>d.x===lock.x&&d.y===lock.y);
  const a=s.state.agents[0];a.x=lock.x-.5;a.y=lock.y+.5;for(const g of s.state.guards){g.x=1.5;g.y=11.5;g.points=[[1,11]];g.route=[];}
  if(withCard)s.state.keycards=1;
  const plan=s.previewHack(0);assert.equal(plan.kind,'lock');assert.equal(plan.keycard,withCard);
  if(withCard)assert.equal(plan.ap,1);else assert.ok(plan.ap>=1);
  assert.equal(s.hack(0),true);toPlayer(s);assert.equal(door.locked,false);
 }
});
test('realtime: the card opens the lock with no hack delay',()=>{
 const s=makeConsulate({mode:'realtime'});s.sealDeployment();const lock=s.state.security.locks[0],door=[...s.doors.values()].find(d=>d.x===lock.x&&d.y===lock.y);
 const a=s.state.agents[0];a.x=lock.x-.5;a.y=lock.y+.5;s.state.keycards=1;
 assert.equal(s.previewHack(0).seconds,0);assert.equal(s.hack(0),true);assert.equal(door.locked,false);assert.equal(a.hack??null,null);
});
test('every other guard carries a medkit, up to the cap',async()=>{
 const {MEDKIT_CAP}=await import('../src/sim.js');
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const a=s.state.agents[0],before=a.loadout.medkits;
 const g0=downedNext(s);assert.equal(s.previewSearch(0).medkit,true);assert.equal(s.searchBody(0),true);assert.equal(a.loadout.medkits,before+1);
 const g1=s.state.guards[1];g1.hp=0;g1.mode='down';g1.route=[];g1.x=a.x+.8;g1.y=a.y;g0.x=20;
 assert.equal(s.previewSearch(0).guard,1);assert.equal(s.previewSearch(0).medkit,false);assert.equal(s.searchBody(0),true);assert.equal(a.loadout.medkits,before+1);
 const g2=s.state.guards[2];g2.hp=0;g2.mode='down';g2.route=[];g2.x=a.x+.8;g2.y=a.y;g1.x=20;a.loadout.medkits=MEDKIT_CAP;
 assert.equal(s.previewSearch(0).medkit,false);s.searchBody(0);assert.equal(a.loadout.medkits,MEDKIT_CAP);
});
