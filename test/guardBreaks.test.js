import test from 'node:test';
import assert from 'node:assert/strict';
import {BREAKS,CHATS,advanceBreaks,breakHearing,breakLabel,breakSight,chatLine,onBreak,plantBreaks} from '../src/guardBreaks.js';
import {drawBreak} from '../src/guardBreakView.js';
import {scenarioById} from '../src/scenarios.js';
import {LEVELS} from '../src/levels.js';
const night=(id,seed=3)=>{const sim=scenarioById(id).make({mode:'turns'});sim.state.agents.forEach(a=>{a.hidden=99;});assert.ok(plantBreaks(sim.state,seed));return sim;};
const round=sim=>{sim.endTurn();for(let i=0;i<4000&&sim.state.turn.stage!=='player';i++)sim.tick(.05);};
test('over a quiet night the guards of every plan stop now and then, and go back to their round',()=>{
 const kinds=new Set();let back=0;
 for(const {id} of LEVELS.slice(0,8)){
  const sim=night(id);const was=new Map();
  for(let i=0;i<14&&sim.state.phase==='active';i++){round(sim);for(const g of sim.state.guards){if(onBreak(g)){kinds.add(g.break.kind);was.set(g,[g.x,g.y]);for(const d of sim.doors.values())assert.ok(Math.hypot(g.x-d.x-.5,g.y-d.y-.5)>=1.3,'never in a doorway');}else if(was.has(g)&&Math.hypot(g.x-was.get(g)[0],g.y-was.get(g)[1])>.5)back++;}}
 }
 assert.ok(kinds.has('smoke')&&kinds.has('phone'),[...kinds].join());assert.ok(back>5);
});
test('the same deployment deals the same breaks, also after loading, and another one does not',()=>{
 const log=(seed,load)=>{const sim=night('bank-v1',seed),out=[];for(let i=0;i<12;i++){if(load&&i===5)assert.ok(sim.restore(JSON.parse(JSON.stringify(sim.snapshot())))!==false);round(sim);out.push(sim.state.guards.map(g=>g.break?.kind??'-').join());}return out.join('|');};
 assert.equal(log(4),log(4));assert.equal(log(4),log(4,true));assert.notEqual(log(4),log(9));
});
test('on a break they see and hear less, and anything that wakes them ends it',()=>{
 const sim=night('bank-v1'),g=sim.state.guards.find(x=>!x.dog),a=sim.state.agents[0];
 g.break={kind:'phone',until:9};assert.equal(breakSight(g),BREAKS.phone.sight);assert.ok(breakHearing(g)<1);assert.match(breakLabel(g,8),/1 turno$/);assert.match(breakLabel(g,7),/2 turnos$/);
 Object.assign(a,{hidden:null,x:g.x+2.4*Math.cos(g.angle),y:g.y+2.4*Math.sin(g.angle)});
 const seen=sim.currentWatch()[0].guards;delete g.break;const before=sim.currentWatch()[0].guards;assert.ok(seen<=before);
 g.break={kind:'phone',until:9};g.mode='investigate';assert.equal(onBreak(g),false);assert.equal(breakSight(g),Infinity);assert.equal(breakLabel(g,2),'');
});
test('two of them close together talk, each in turn, and stop together',()=>{
 const people=[0,1].map(i=>({x:i*2,y:0,hp:100,mode:'patrol',points:[[0,0]],rank:'rookie',breakAt:2,profile:{id:'private-guard'}})),state={mode:'turns',turn:{round:2},guards:people,plan:null,breaks:{seed:5}};
 const began=advanceBreaks(state);assert.deepEqual(began.map(b=>b.kind),['chat','chat']);
 const said=[0,1,2,3].map(step=>people.map((g,i)=>chatLine(g,i,step,5)));for(const pair of said)assert.equal(pair.filter(Boolean).length,1);assert.ok(CHATS.some(c=>c.every((l,i)=>said[i].includes(l))));
 people[1].engaged=true;state.turn.round=3;advanceBreaks(state);assert.equal(people[0].break,undefined);
});
test('nobody stops with the alarm on, in a raid, or if they are the keen sort',()=>{
 const g={x:0,y:0,hp:100,mode:'patrol',points:[[0,0]],breakAt:1,profile:{id:'bodyguard'}},state={mode:'turns',turn:{round:5},guards:[g],plan:null,breaks:{seed:1}};
 advanceBreaks(state);assert.equal(g.break,undefined);g.profile.id='private-guard';state.lockdown=true;advanceBreaks(state);assert.equal(g.break,undefined);state.lockdown=false;advanceBreaks(state);assert.ok(g.break);
 assert.equal(plantBreaks({mode:'turns',raid:{}},1),false);assert.equal(plantBreaks({mode:'realtime'},1),false);
});
test('every break draws with finite numbers, moving or still',()=>{
 for(const kind of Object.keys(BREAKS))for(const still of [true,false]){let n=0;const pen=new Proxy({},{get:()=>(...v)=>{n++;assert.ok(v.every(Number.isFinite));}});drawBreak(pen,{x:3,y:4,angle:1,break:{kind}},48,2.3,still);assert.ok(n>3);}
});
