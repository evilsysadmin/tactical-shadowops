import test from 'node:test';
import assert from 'node:assert/strict';
import {intelAvailable,intelExpired,intelRoundsRemaining,intelWindowNotice,extendIntelWindow} from '../src/intelWindow.js';
import {levelById,makeLevel,parseLevel} from '../src/levels.js';
import {makeSim} from '../src/sim.js';
import {readFileSync} from 'node:fs';

const setup=(mode='turns')=>{
 const s=makeLevel(levelById('lab-v1'),makeSim,{mode});
 for(const g of s.state.guards)Object.assign(g,{hp:0,mode:'down',discovered:true,missed:true});
 return s;
};
const step=s=>{s.state.turn.stage='action';s.state.turn.remaining=.3;s.tick(.01);};
const round=s=>{assert.ok(s.endTurn());for(let i=0;i<30&&s.state.turn.stage==='enemy'&&s.state.phase==='active';i++)s.tick(.1);assert.equal(s.state.turn.stage,'player');};
test('optional intel deadline warns at round nine, expires at twelve and never affects collected or legacy intel',()=>{
 const state={mode:'turns',turn:{round:9},intel:{expiresAtRound:12,collected:false}};
 assert.equal(intelRoundsRemaining(state),3);assert.match(intelWindowNotice(state),/3 rondas/);
 state.turn.round=11;assert.equal(intelAvailable(state),true);
 state.turn.round=12;assert.equal(intelExpired(state),true);assert.equal(intelAvailable(state),false);assert.match(intelWindowNotice(state),/agotada/);
 state.turn.round=13;assert.equal(intelWindowNotice(state),'');
 state.intel.collected=true;assert.equal(intelExpired(state),false);
 state.intel={collected:false};assert.equal(intelAvailable(state),true);
});
test('Helix intel expires without failing the mission, grants no loot and preserves ordinary extraction',()=>{
 const s=setup();s.state.turn.round=8;round(s);assert.match(s.state.events.at(-1).msg,/3 rondas/);
 s.state.turn.round=11;round(s);assert.equal(s.state.turn.round,12);assert.equal(s.state.phase,'active');
 assert.equal(intelExpired(s.state),true);
 const restored=setup();assert.ok(restored.restore(s.snapshot()));
 assert.equal(intelExpired(restored.state),true);
 Object.assign(restored.state.agents[0],restored.state.intel);step(restored);
 assert.equal(restored.state.intel.collected,false);assert.notEqual(restored.state.intelSalvageRecovered,true);
 Object.assign(restored.state.agents[0],restored.objective);step(restored);
 assert.equal(restored.state.carrier,0);
 restored.state.agents.forEach(a=>Object.assign(a,restored.exit));step(restored);
 assert.equal(restored.state.phase,'won');
});
test('collected intel stays collected; legacy snapshots and realtime do not gain a deadline',()=>{
 const s=setup();s.state.turn.round=11;Object.assign(s.state.agents[0],s.state.intel);step(s);
 assert.equal(s.state.intel.collected,true);s.state.turn.round=12;
 assert.equal(intelExpired(s.state),false);assert.equal(s.state.intelSalvageRecovered,true);
 const legacy=setup(),snap=legacy.snapshot();delete snap.state.intel.expiresAtRound;snap.state.turn.round=20;
 assert.ok(legacy.restore(snap));assert.equal(intelAvailable(legacy.state),true);
 assert.equal(intelRoundsRemaining(setup('realtime').state),null);
 const raw=JSON.parse(readFileSync(new URL('../src/maps/lab.json',import.meta.url)));
 assert.throws(()=>parseLevel({...raw,requiresIntel:true}),/intel deadline/);
 assert.throws(()=>parseLevel({...raw,intel:{...raw.intel,expiresAtRound:2}}),/intel deadline/);
});

test('optional extension applies once before expiration and cannot revive an expired or collected objective',()=>{
 const state={mode:'turns',turn:{round:11},intel:{expiresAtRound:12,extensionDevice:'device',collected:false}};
 assert.equal(extendIntelWindow(state,'other'),false);
 assert.equal(extendIntelWindow(state,'device'),true);
 assert.equal(state.intel.expiresAtRound,15);
 assert.equal(extendIntelWindow(state,'device'),false);
 for(const variant of [{expiresAtRound:11},{collected:true},{expiresAtRound:undefined},{extensionDevice:undefined}]){
  const copy={...state,intel:{expiresAtRound:12,extensionDevice:'device',collected:false,...variant}};
  assert.equal(extendIntelWindow(copy,'device'),false);
 }
});
test('Helix device completion grants the extension and the saved game preserves it',()=>{
 const s=setup();s.state.turn.round=11;
 const terminal=s.state.security.terminals.find(t=>t.id==='terminal-security');
 const a=s.state.agents[0];Object.assign(a,{x:terminal.x-.5,y:terminal.y});
 const request={kind:'terminal',target:terminal.id};
 assert.ok(s.previewHack(0,request)?.ok);
 assert.ok(s.hack(0,request));assert.equal(s.state.intel.expiresAtRound,15);
 assert.equal(s.state.intel.extensionUsed,true);
 assert.match(s.state.message,/ampliada 3 rondas/);
 const restored=setup();assert.ok(restored.restore(s.snapshot()));
 assert.equal(restored.state.intel.expiresAtRound,15);
 assert.equal(extendIntelWindow(restored.state,terminal.id),false);
 restored.state.turn.round=12;assert.equal(intelAvailable(restored.state),true);
 restored.state.turn.round=15;assert.equal(intelExpired(restored.state),true);
 const raw=JSON.parse(readFileSync(new URL('../src/maps/lab.json',import.meta.url)));
 assert.throws(()=>parseLevel({...raw,intel:{...raw.intel,extensionDevice:'unknown'}}),/intel extension/);
});
