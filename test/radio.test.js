import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {RADIO} from '../src/noise.js';
// Take the first guard down in place (as a takedown does) without walking up to it.
function downFirst(s){const g=s.state.guards[0];g.hp=0;g.mode='down';g.route=[];g.downSpot={x:g.x,y:g.y};return g;}
function runTurn(s){assert.ok(s.endTurn());for(let i=0;i<60&&s.state.turn.stage!=='player';i++)s.tick(.05);}
test('turn mode: a downed, unfound guard misses the radio check and a colleague is sent to the spot',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.state.paused=false;const g=downFirst(s);
 for(let r=1;r<RADIO.rounds;r++){runTurn(s);assert.equal(g.missed,undefined,'no check before round '+RADIO.rounds);}
 runTurn(s);
 assert.equal(g.missed,true);assert.equal(s.state.radio.misses,1);assert.equal(s.state.radio.next,RADIO.rounds);
 const sent=s.state.guards.filter(o=>o!==g&&o.mode==='investigate'&&o.lastSeen&&Math.hypot(o.lastSeen.x-g.downSpot.x,o.lastSeen.y-g.downSpot.y)<1e-6);
 assert.equal(sent.length,1);assert.match(s.state.events.map(e=>e.msg).join('|'),/Control de radio/);
});
test('realtime: the check fires every RADIO.seconds and only once per missing guard',()=>{
 const s=makeSim(MAP);s.state.paused=false;const g=downFirst(s);
 const t0=s.state.radio.next;assert.equal(t0,RADIO.seconds);
 s.state.radio.next=.05;s.tick(.1);assert.equal(g.missed,true);assert.equal(s.state.radio.misses,1);
 s.state.radio.next=.05;s.tick(.1);assert.equal(s.state.radio.misses,1,'a missed guard is not reported twice');
});
test('found bodies are not reported by radio',()=>{
 const s=makeSim(MAP);s.state.paused=false;const g=downFirst(s);g.discovered=true;
 s.state.radio.next=.05;s.tick(.1);assert.equal(s.state.radio.misses,0);assert.equal(g.missed,undefined);
});
