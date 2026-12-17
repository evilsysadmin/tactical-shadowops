import test from 'node:test';
import assert from 'node:assert/strict';
import {eventFacilityBlueprint} from '../src/proceduralEvents.js';
import {connectedFacilityBlueprint} from '../src/proceduralConnected.js';
import {facilityScenario,formatFacilityReference,parseFacilityReference} from '../src/facilityCatalog.js';
import {activePowerEvent} from '../src/ambientEvent.js';
import {intelAvailable,intelExpired} from '../src/intelWindow.js';

test('V5 derives four reproducible event profiles without modifying earlier layouts or requirements',()=>{
 const profiles=new Set(),zones=new Set();
 for(const seed of [...Array.from({length:32},(_,i)=>i),0xffffffff]){
  const a=eventFacilityBlueprint(seed),b=connectedFacilityBlueprint(seed);
  assert.deepEqual(a,eventFacilityBlueprint(seed));
  assert.deepEqual(a.grid,b.grid);
  assert.deepEqual(a.patrols,b.patrols);
  assert.deepEqual(a.security,b.security);
  assert.deepEqual(a.vents,b.vents);
  assert.equal(a.requiresIntel,undefined);
  assert.equal(b.intel.expiresAtRound,undefined);
  assert.equal(b.powerEvent,undefined);
  assert.notEqual(a.bestKey,b.bestKey);
  profiles.add(Number(!!a.intel.expiresAtRound)+2*Number(!!a.powerEvent));
  if(a.intel.expiresAtRound)assert.ok(a.intel.expiresAtRound>=18&&a.intel.expiresAtRound<=22);
  if(a.powerEvent){
   assert.ok(a.powerEvent.startRound>=5&&a.powerEvent.startRound<=9);
   assert.ok([2,3].includes(a.powerEvent.endRound-a.powerEvent.startRound));
   assert.ok(!a.powerEvent.zones.includes('concrete'));
   zones.add(a.powerEvent.zones[0]);
  }
 }
 assert.equal(profiles.size,4);assert.ok(zones.size>=2);
});
test('V5 scenario registry, briefing-level metadata and runtime preserve mode and save boundaries',()=>{
 const seeds=Array.from({length:32},(_,i)=>i);
 const seed=seeds.find(n=>{const b=eventFacilityBlueprint(n);return b.powerEvent&&b.intel.expiresAtRound});
 assert.ok(Number.isInteger(seed));
 const id=formatFacilityReference(seed,5);
 assert.equal(parseFacilityReference(String(seed),5).id,id);
 assert.equal(parseFacilityReference(id,2).id,id);
 assert.equal(formatFacilityReference(seed),formatFacilityReference(seed,2));
 const entry=facilityScenario(id),s=entry.make({mode:'turns'});
 assert.equal(s.scenario,id);assert.deepEqual(s.state.powerEvent,s.level.powerEvent);
 assert.equal(s.state.intel.expiresAtRound,s.level.intel.expiresAtRound);
 s.state.turn.round=s.state.powerEvent.startRound;assert.ok(activePowerEvent(s.state));
 const restored=entry.make({mode:'turns'});assert.ok(restored.restore(s.snapshot()));
 assert.deepEqual(activePowerEvent(restored.state),activePowerEvent(s.state));
 restored.state.turn.round=restored.state.powerEvent.endRound;assert.equal(activePowerEvent(restored.state),null);
 assert.ok(intelAvailable(restored.state));
 restored.state.turn.round=restored.state.intel.expiresAtRound;assert.ok(intelExpired(restored.state));
 const rt=entry.make({mode:'realtime'});assert.equal(rt.state.powerEvent,undefined);assert.equal(rt.state.intel.expiresAtRound,undefined);
 for(const version of [1,2,3,4]){
  const old=facilityScenario(formatFacilityReference(seed,version)).make({mode:'turns'});
  assert.equal(old.state.powerEvent,undefined);assert.equal(old.state.intel.expiresAtRound,undefined);
  assert.equal(!!old.level.requiresIntel,version===4);
 }
});
