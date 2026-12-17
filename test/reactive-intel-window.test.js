import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startIntelWindowOnPrimary,intelAvailable,intelExpired,intelRoundsRemaining} from '../src/intelWindow.js';
import {makeLevel,levelById,parseLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
const setup=(mode='turns')=>{
 const s=makeLevel(levelById('bank-v1'),makeSim,{mode});
 for(const g of s.state.guards)Object.assign(g,{hp:0,mode:'down',discovered:true,missed:true});
 s.state.paused=false;
 return s;
};
const step=s=>{if(s.state.mode==='turns'){s.state.turn.stage='action';s.state.turn.remaining=.3;}s.tick(.01);};
const pick=(s,p)=>{Object.assign(s.state.agents[0],{x:p.x,y:p.y});step(s);};
test('reactive clock starts once, only for pending optional intel',()=>{
 const state={mode:'turns',turn:{round:20},intel:{roundsAfterPrimary:8,collected:false}};
 assert.equal(intelRoundsRemaining(state),null);
 assert.ok(startIntelWindowOnPrimary(state));assert.equal(state.intel.expiresAtRound,28);
 state.turn.round=27;assert.ok(intelAvailable(state));assert.equal(startIntelWindowOnPrimary(state),false);
 state.turn.round=28;assert.ok(intelExpired(state));
 for(const intel of [{collected:true,roundsAfterPrimary:8},{collected:false},{collected:false,roundsAfterPrimary:3}]){
  assert.equal(startIntelWindowOnPrimary({...state,intel}),false);
 }
});
test('Banco Aurelia starts a saved clock on first primary pickup, not on round number',()=>{
 const s=setup();s.state.turn.round=20;
 assert.ok(intelAvailable(s.state));assert.equal(s.state.intel.expiresAtRound,undefined);
 pick(s,s.objective);assert.equal(s.state.carrier,0);assert.equal(s.state.intel.expiresAtRound,28);
 assert.match(s.state.message,/8 rondas/);
 const restored=setup();assert.ok(restored.restore(s.snapshot()));assert.equal(restored.state.intel.expiresAtRound,28);
 restored.state.paused=false;restored.state.turn.round=28;
 restored.state.carrier=null;pick(restored,restored.objective);assert.equal(restored.state.intel.expiresAtRound,28);
 pick(restored,restored.state.intel);assert.equal(restored.state.intel.collected,false);
 restored.state.agents.forEach(a=>Object.assign(a,restored.exit));step(restored);
 assert.equal(restored.state.phase,'won');
});
test('intel first, old snapshots and realtime do not gain a countdown',()=>{
 const early=setup();pick(early,early.state.intel);pick(early,early.objective);
 assert.ok(early.state.intel.collected);assert.equal(early.state.intel.expiresAtRound,undefined);
 const legacy=setup(),snap=legacy.snapshot();delete snap.state.intel.roundsAfterPrimary;
 assert.ok(legacy.restore(snap));legacy.state.paused=false;pick(legacy,legacy.objective);
 assert.equal(legacy.state.intel.expiresAtRound,undefined);
 const rt=setup('realtime');pick(rt,rt.objective);assert.equal(rt.state.intel.expiresAtRound,undefined);
 const raw=JSON.parse(readFileSync(new URL('../src/maps/bank.json',import.meta.url)));
 assert.throws(()=>parseLevel({...raw,requiresIntel:true}),/reactive intel window/);
 assert.throws(()=>parseLevel({...raw,intel:{...raw.intel,expiresAtRound:12}}),/reactive intel window/);
});
