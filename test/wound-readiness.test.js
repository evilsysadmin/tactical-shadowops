import test from 'node:test';
import assert from 'node:assert/strict';
import {woundApPenalty,roundActionPoints} from '../src/woundReadiness.js';
import {makeSim,MAP} from '../src/sim.js';

test('critical health reduces recovery by exactly one AP, relative to actual maximum HP',()=>{
 for(const apMax of [6,7]){
  assert.equal(roundActionPoints({hp:25,maxHp:100,apMax}),apMax-1);
  assert.equal(roundActionPoints({hp:26,maxHp:100,apMax}),apMax);
  assert.equal(roundActionPoints({hp:30,maxHp:120,apMax}),apMax-1);
  assert.equal(roundActionPoints({hp:31,maxHp:120,apMax}),apMax);
  assert.equal(roundActionPoints({hp:0,maxHp:100,apMax}),apMax);
 }
 assert.equal(woundApPenalty({hp:10}),0);
});
test('round recovery is independent per operative, does not alter capacity, and recovers after healing',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[a,b]=s.state.agents;
 s.state.guards=[];a.hp=25;a.apMax=7;a.ap=7;
 const round=()=>{assert.ok(s.endTurn());for(let i=0;i<30&&s.state.turn.stage==='enemy'&&s.state.phase==='active';i++)s.tick(.1);assert.equal(s.state.turn.stage,'player');};
 round();assert.equal(a.ap,6);assert.equal(a.apMax,7);assert.equal(b.ap,6);
 assert.ok(s.state.events.some(e=>e.msg.includes('Heridas graves (-1 AP)')));
 const ap=a.ap;
 assert.ok(s.toggleOverwatch());assert.ok(s.toggleOverwatch());assert.equal(a.ap,ap);
 a.hp=55;assert.equal(a.ap,ap);
 round();assert.equal(a.ap,7);assert.equal(b.ap,6);
});
