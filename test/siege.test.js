import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel,parseLevel} from '../src/levels.js';
import {siegeDone,siegeLabel} from '../src/siege.js';
import {missionReport} from '../src/report.js';
const make=()=>makeLevel(levelById('radio-station-v1'),makeSim,{mode:'turns',encounterTier:'private',encounterSeed:7});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
// Everybody already inside is out of the way; the waves cannot hurt anyone.
const calm=s=>{for(const g of s.state.guards)if(!g.outside){g.hp=0;g.discovered=true;g.missed=true;}};
const drop=s=>{for(const g of s.state.guards)if(g.raider&&g.hp>0){g.hp=0;g.discovered=true;g.missed=true;}};
const at=(a,x,y)=>Object.assign(a,{x,y,route:[]});
const label=s=>siegeLabel(s.state,s.state.turn.round);
const start=s=>{at(s.state.agents[0],s.objective.x,s.objective.y);s.tick(.05);if(s.state.siege.started===null)pass(s);};
test('nothing moves until somebody reaches the set; touching it is not enough to win',()=>{
 const s=make();calm(s);assert.equal(s.state.guards.filter(g=>g.outside).length,6);pass(s);pass(s);
 assert.equal(s.state.siege.started,null);assert.equal(label(s),'TRANSMISIÓN SIN EMPEZAR');
 start(s);assert.notEqual(s.state.siege.started,null);assert.equal(s.state.carrier,null);
});
test('it runs while manned, stops when the room is empty and hands over the data at the end',()=>{
 const s=make();calm(s);start(s);let n=s.state.siege.done;pass(s);drop(s);assert.equal(s.state.siege.done,n+1);
 at(s.state.agents[0],3.5,8.5);n=s.state.siege.done;pass(s);drop(s);assert.equal(s.state.siege.done,n);assert.match(label(s),/^TRANSMISIÓN PARADA /);
 at(s.state.agents[1],9.5,2.5);let guard=0;while(!siegeDone(s.state)&&guard++<9){pass(s);drop(s);}
 assert.equal(s.state.siege.done,s.level.siege.rounds);assert.equal(s.state.carrier,1,'whoever held the room has the data');assert.match(label(s),/^TRANSMISIÓN COMPLETA/);
 s.state.agents.forEach((a,i)=>at(a,1.5+i*.6,1.5));for(let i=0;i<3&&s.state.phase==='active';i++){s.tick(.05);if(s.state.phase==='active')pass(s);}assert.equal(s.state.phase,'won');
 assert.equal(missionReport(s.state).siege,true);
});
test('the waves come on time through their own gate, even if the crew walks away',()=>{
 const s=make();calm(s);start(s);const began=s.state.siege.started,came=[];const look=()=>s.state.siege.waves.forEach((w,k)=>{if(w.arrived&&came[k]===undefined){came[k]=s.state.turn.round-began;assert.ok(s.doors.get(w.gate.join(',')).open);}});look();drop(s);
 at(s.state.agents[0],3.5,8.5);
 for(let i=0;i<6;i++){pass(s);look();drop(s);}
 assert.deepEqual(came,s.level.siege.waves.map(w=>w.after));assert.ok(!s.state.guards.some(g=>g.outside));
});
test('opening a gate early lets those people in, and a save keeps the count',()=>{
 const s=make();calm(s);Object.assign(s.doors.get('19,9'),{open:true,locked:false});pass(s);assert.equal(s.state.siege.waves[0].arrived,true);assert.equal(s.state.siege.waves[1].arrived,false);
 drop(s);start(s);pass(s);const t=make();assert.ok(t.restore(JSON.parse(JSON.stringify(s.snapshot()))));assert.deepEqual(t.state.siege,s.state.siege);
});
test('a map with a broken siege is refused',()=>{
 const raw=()=>JSON.parse(readFileSync(new URL('../src/maps/radio-station.json',import.meta.url)));
 for(const spoil of [m=>m.siege.area.x=16,m=>m.siege.waves[0].gate=[1,2],m=>m.siege.waves[0].gang=9,m=>m.siege.rounds=0]){const m=raw();spoil(m);assert.throws(()=>parseLevel(m),/siege/);}
});
