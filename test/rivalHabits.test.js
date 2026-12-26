import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel} from '../src/levels.js';
import {charges,chargeRoute,alarmRun,guardsObjective,CHARGE} from '../src/rivalHabits.js';
const make=(id,tier)=>makeLevel(levelById(id),makeSim,{mode:'turns',encounterTier:tier,encounterSeed:5});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
const only=(s,i)=>s.state.guards.forEach((g,n)=>{if(n!==i){g.hp=0;g.discovered=true;g.missed=true;}});

test('bikers, fanatics and shotguns close in; the wounded and the trained do not',()=>{
 const g=(id,hp=100,weapon='glock17')=>({profile:{id},hp,x:0,y:0,inventory:{equipment:[{group:'weapons',id:weapon,quantity:1}]}});
 assert.ok(charges(g('biker'))&&charges(g('zealot'))&&charges(g('thug',100,'zabala-12')));
 assert.ok(!charges(g('soldier'))&&!charges(g('biker',CHARGE.hp)));
 const target={x:5,y:0},route=chargeRoute(g('biker'),target,[{x:1,y:0},{x:2,y:0},{x:3,y:0},{x:5,y:0}]);
 assert.ok(Math.abs(route.at(-1).x-CHARGE.step)<1e-6);
 const near=chargeRoute(g('biker'),{x:2.4,y:0},[{x:1,y:0},{x:2.4,y:0}]);assert.ok(2.4-near.at(-1).x>=CHARGE.stop-1e-6,'stops short');
 assert.equal(chargeRoute(g('biker'),{x:1.4,y:0},[{x:1.4,y:0}]),null);assert.equal(chargeRoute(g('biker'),target,[{x:1,y:0}],{occupied:()=>true}),null);
});
test('a charging biker gains ground on the squad during its phase',()=>{
 const s=make('biker-den-v1','bikers');only(s,0);const a=s.state.agents[0],g=s.state.guards[0];s.state.agents[1].x=1.5;s.state.agents[1].y=1.5;
 Object.assign(a,{x:1.5,y:6.5});Object.assign(g,{x:6.5,y:6.5,engaged:true,alerted:true,mode:'combat',profile:{...g.profile,id:'biker'},lastSeen:{x:1.5,y:6.5}});s.state.compromised=true;
 const before=Math.hypot(g.x-a.x,g.y-a.y);pass(s);const after=Math.hypot(g.x-a.x,g.y-a.y);assert.ok(before-after>.8,'moved '+(before-after));assert.ok(after>=1);
});
test('one site guard runs for the panel and rings it unless stopped',()=>{
 const start=()=>{const s=make('mall-v1','private'),i=0;only(s,i);const g=s.state.guards[i],p=s.state.security.alarms[0],a=s.state.agents[0];
  g.profile={...g.profile,id:'private-guard',name:'Vigilante'};Object.assign(g,{x:19.5,y:Math.floor(p.y)+.5,engaged:true,alerted:true,mode:'combat',lastSeen:{x:17.5,y:5.5}});Object.assign(a,{x:17.5,y:Math.floor(p.y)+.5,hp:100});s.state.compromised=true;return {s,g,p};};
 const {s,g,p}=start();const far=Math.hypot(g.x-p.x,g.y-p.y);pass(s);assert.equal(g.alarmRun,p.id);const eta=s.alarmRunner();assert.equal(eta.guard,g);assert.ok(eta.turns>=1);assert.ok(Math.hypot(g.x-p.x,g.y-p.y)<far);assert.equal(s.state.lockdown,false);
 let took=0;for(;took<10&&!s.state.lockdown&&s.state.phase==='active';took++)pass(s);assert.equal(s.state.lockdown,true);assert.equal(took,eta.turns,'the countdown is honest');assert.equal(s.alarmRunner(),null);
 const t=start();pass(t.s);Object.assign(t.g,{hp:0,discovered:true,missed:true});for(let i=0;i<4;i++)pass(t.s);assert.equal(t.s.state.lockdown,false,'stopped in time');
 const h=start();pass(h.s);h.p.hacked=true;h.s.state.security.alarms[0].hacked=true;pass(h.s);assert.ok(!h.g.alarmRun);
});
test('only one runner at a time, and never without a live panel',()=>{
 const g={profile:{id:'private-guard'},hp:100,x:0,y:0},live={alarms:[{id:'a',x:1,y:1}]};
 assert.equal(alarmRun(g,[g],live,false).id,'a');assert.equal(alarmRun(g,[g,{hp:100,alarmRun:'a'}],live,false),null);
 assert.equal(alarmRun(g,[g],{alarms:[{id:'a',x:1,y:1,hacked:true}]},false),null);assert.equal(alarmRun(g,[g],live,true),null);assert.equal(alarmRun({...g,alarmTried:true},[g],live,false),null);
});
test('close protection goes to the objective while it is still there',()=>{
 assert.ok(guardsObjective({profile:{id:'bodyguard'}},null));assert.ok(!guardsObjective({profile:{id:'bodyguard'}},0));assert.ok(!guardsObjective({profile:{id:'soldier'}},null));
});
