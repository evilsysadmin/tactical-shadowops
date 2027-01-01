import test from 'node:test';
import assert from 'node:assert/strict';
import {TALK,crewTalk,startTalk} from '../src/crewTalk.js';
import {scenarioById} from '../src/scenarios.js';
const mission=()=>{const sim=scenarioById('bank-v1').make({mode:'turns'});for(const g of sim.state.guards)g.mode='patrol';return sim;};
const hear=(talk,sim,from,to,opts)=>{const out=[];for(let t=from;t<to;t+=.1){const l=crewTalk(talk,sim,t,opts);if(l)out.push({who:l.agent.serviceId,text:l.text,at:t});}return out;};
test('nothing happens, nothing is said; what happens is said once, and the other answers',()=>{
 const sim=mission(),talk=startTalk();assert.deepEqual(hear(talk,sim,0,8),[]);
 sim.state.playerShots=1;const said=hear(talk,sim,8,20);assert.equal(said.length,2);assert.notEqual(said[0].who,said[1].who);assert.ok(said[1].at-said[0].at>=TALK.line);
 sim.state.playerShots=2;assert.deepEqual(hear(talk,sim,40,60),[],'not twice in one night');
});
test('small talk waits its turn, in order, and never blocks what comes after',()=>{
 const sim=mission(),talk=startTalk(),dog=sim.state.guards[0];sim.state.sky='rain';dog.dog=true;
 const said=hear(talk,sim,0,60,{sees:g=>g===dog,entry:true});
 assert.deepEqual(talk.said,['window','rain','dog']);assert.equal(said.length,6);for(let i=2;i<6;i+=2)assert.ok(said[i].at-said[i-1].at>=TALK.gap-.2);
});
test('an emergency cuts in, and somebody on the floor does not answer',()=>{
 const sim=mission(),talk=startTalk();sim.state.sky='fog';hear(talk,sim,0,1);
 sim.state.agents[0].hp=0;const said=hear(talk,sim,1,30);assert.equal(said.length,1);assert.equal(said[0].who,'Echo');assert.match(said[0].text,/Háblame/);
});
test('talk never touches the night itself, and stops when it is over',()=>{
 const sim=mission(),talk=startTalk(),before=JSON.stringify(sim.snapshot());hear(talk,sim,0,10,{entry:true});assert.equal(JSON.stringify(sim.snapshot()),before);
 sim.state.phase='success';sim.state.playerShots=3;assert.deepEqual(hear(talk,sim,20,30),[]);
});
