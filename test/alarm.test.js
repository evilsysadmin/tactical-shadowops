import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeLab} from '../src/lab.js';
import {makeWarehouse} from '../src/warehouse.js';
import {LOCKDOWN} from '../src/security.js';
const at=(a,x,y)=>{a.x=x;a.y=y;};
// Fill an operative's exposure in front of a guard to compromise the mission.
function compromise(s){const a=s.state.agents[0],g=s.state.guards[0];at(a,g.x+1.5,g.y);g.angle=0;a.exposure=.99;s.state.paused=false;for(let i=0;i<5&&!s.state.compromised;i++)s.tick(.05);assert.ok(s.state.compromised);return a;}
test('compromise with an active panel escalates to a general alarm: all guards converge',()=>{
 const s=makeSim(MAP);compromise(s);
 assert.ok(s.state.lockdown);assert.equal(s.state.lockdownEvents,1);
 const others=s.state.guards.slice(1);assert.ok(others.every(g=>g.mode==='investigate'&&g.lastSeen&&g.searchTime>0));
 assert.match(s.state.message+s.state.events.map(e=>e.msg).join(),/Alarma general/);
});
test('a panel hacked beforehand prevents escalation',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],p=s.state.security.alarms[0];
 at(a,p.x-.8,p.y);const plan=s.previewHack(0);assert.equal(plan.kind,'alarm');assert.ok(s.hack(0));assert.ok(p.hacked);
 const r=makeSim(MAP);r.state.security.alarms[0].hacked=true;compromise(r);assert.equal(r.state.lockdown,false);
 assert.ok(r.state.guards.slice(1).every(g=>g.mode==='patrol'));
});
test('hacking the panel during a general alarm silences it',()=>{
 const s=makeSim(MAP);compromise(s);const a=s.state.agents[1],p=s.state.security.alarms[0];
 s.state.guards=[];at(a,p.x-.8,p.y);s.select(1);assert.ok(s.hack(1));
 for(let i=0;i<80&&s.state.lockdown;i++)s.tick(.05);
 assert.equal(s.state.lockdown,false);assert.equal(s.state.lockdownEvents,2);assert.ok(s.state.compromised);
});
test('lockdown speeds detection; hacked panels never escalate',()=>{
 assert.ok(LOCKDOWN.detection>1&&LOCKDOWN.patrolSpeed>1.15);
 const w=makeWarehouse();w.state.security.alarms.forEach(p=>p.hacked=true);compromise(w);assert.equal(w.state.lockdown,false);
 assert.equal(makeLab().state.security.alarms.length,1);
});
import {makeCueTracker,deviceSamples} from '../src/fieldAudio.js';
import {briefingSummary} from '../src/briefingView.js';
import {makeOperation} from '../src/operation.js';
test('general alarm sounds a siren once and a chirp when silenced; briefing lists panels',()=>{
 const s=makeSim(MAP),t=makeCueTracker();t.collect(s.state);
 s.state.lockdown=true;s.state.lockdownEvents=1;assert.ok(t.collect(s.state).some(c=>c.kind==='siren'));assert.ok(!t.collect(s.state).some(c=>c.kind==='siren'));
 s.state.lockdown=false;s.state.lockdownEvents=2;assert.ok(t.collect(s.state).some(c=>c.kind==='silenced'));
 for(const k of ['siren','silenced'])assert.ok(deviceSamples(16000,k).every(v=>Math.abs(v)<=1));
 assert.match(briefingSummary(makeOperation(0)).security,/panel de alarma en Acceso/);assert.match(briefingSummary(makeLab()).security,/panel de alarma en Vestuario/);
});
