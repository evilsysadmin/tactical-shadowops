import test from 'node:test';
import assert from 'node:assert/strict';
import {woundApThreshold,woundApPenalty,roundActionPoints} from '../src/woundReadiness.js';
import {skillBenefit} from '../src/hud.js';
import {makeSim,MAP} from '../src/sim.js';

test('Vanguard delays the game AP penalty without granting extra capacity or immunity',()=>{
 for(const resistance of [50,64,65,85]){
  const a={hp:30,maxHp:120,apMax:7,skills:{resistance}};
  const trained=resistance>=65;
  assert.equal(woundApThreshold(a.skills),trained?15:25);
  assert.equal(roundActionPoints(a),trained?7:6);
  a.hp=18;assert.equal(woundApPenalty(a),1);
  a.hp=19;assert.equal(woundApPenalty(a),trained?0:1);
  a.hp=0;assert.equal(woundApPenalty(a),0);
 }
 assert.equal(woundApThreshold({resistance:NaN}),25);
 assert.match(skillBenefit('resistance',{resistance:65}),/15%/);
 assert.doesNotMatch(skillBenefit('resistance',{resistance:64}),/15%/);
});
test('Vanguard and ordinary operatives recover independently at the next round',()=>{
 const s=makeSim(MAP,{mode:'turns'}),[a,b]=s.state.agents;
 s.state.guards=[];
 for(const unit of [a,b])Object.assign(unit,{hp:20,maxHp:100,ap:6,apMax:6});
 a.skills.resistance=65;b.skills.resistance=64;
 const round=()=>{assert.ok(s.endTurn());for(let i=0;i<30&&s.state.turn.stage==='enemy'&&s.state.phase==='active';i++)s.tick(.1);assert.equal(s.state.turn.stage,'player');};
 round();assert.equal(a.ap,6);assert.equal(b.ap,5);
 a.hp=15;round();assert.equal(a.ap,5);assert.equal(b.ap,5);
 a.hp=16;round();assert.equal(a.ap,6);assert.equal(a.apMax,6);
});
