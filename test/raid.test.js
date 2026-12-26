import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel} from '../src/levels.js';
import {raidCountdown,raidWaiting} from '../src/raid.js';
const make=()=>makeLevel(levelById('biker-den-v1'),makeSim,{mode:'turns',encounterTier:'bikers',encounterSeed:7});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const calm=s=>{for(const g of s.state.guards)if(!g.outside)g.hp=0;for(const g of s.state.guards)if(g.hp===0){g.discovered=true;g.missed=true;}};
const gate=s=>s.doors.get('4,9');

test('half the gang waits in the street and ignores the noise inside',()=>{
 const s=make(),out=s.state.guards.filter(g=>g.outside);assert.equal(out.length,3);assert.equal(s.state.guards.length,8);
 calm(s);const at=out.map(g=>[g.x,g.y]);pass(s);pass(s);
 assert.deepEqual(out.map(g=>[g.x,g.y]),at);assert.equal(raidCountdown(s.state),'');assert.ok(raidWaiting(s.state));assert.equal(gate(s).open,false);
});
test('taking the strongbox starts a visible clock and the gate opens on time',()=>{
 const s=make();calm(s);Object.assign(s.state.agents[0],{x:s.objective.x,y:s.objective.y});
 pass(s);assert.equal(s.state.carrier,0);const first=s.state.raid.left;assert.ok(first>=s.level.raid.afterGrab-1&&first<=s.level.raid.afterGrab);assert.match(raidCountdown(s.state),/^REFUERZOS · \d TURNOS$/);
 let rounds=0;while(raidWaiting(s.state)&&rounds<8){pass(s);rounds++;}
 assert.equal(rounds,first);assert.ok(gate(s).open);assert.equal(raidCountdown(s.state),'');
 const raiders=s.state.guards.filter(g=>g.raider);assert.equal(raiders.length,3);assert.ok(!s.state.guards.some(g=>g.outside));
 const before=raiders.map(g=>[g.x,g.y]);pass(s);assert.ok(raiders.some((g,i)=>Math.hypot(g.x-before[i][0],g.y-before[i][1])>.5),'they come in');
});
test('being discovered calls them too, and opening the gate yourself lets them in',()=>{
 const s=make();calm(s);s.state.compromised=true;pass(s);assert.ok(s.state.raid.left>s.level.raid.afterGrab);
 const t=make();calm(t);Object.assign(gate(t),{open:true,locked:false});pass(t);assert.equal(t.state.raid.arrived,true);
});
test('leaving before they arrive wins, and a save keeps the clock',()=>{
 const s=make();calm(s);s.state.carrier=0;pass(s);const left=s.state.raid.left;
 const t=make();assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.equal(t.state.raid.left,left);assert.equal(t.state.guards.filter(g=>g.outside).length,3);
 s.state.agents.forEach((a,i)=>Object.assign(a,{x:1.5+i*.6,y:1.5}));pass(s);assert.equal(s.state.phase,'won');
});
