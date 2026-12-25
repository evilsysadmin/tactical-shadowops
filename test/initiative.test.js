import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {initiativeOrder,guardActs} from '../src/initiative.js';
import {speedFromCareer,attributeUpgradeQuote} from '../src/skills.js';
const op=(speed,extra={})=>({hp:100,speed,...extra}),foe=(mobility,extra={})=>({hp:100,mode:'combat',ability:{mobility},...extra});
const shape=o=>o?.map(b=>(b.side==='squad'?'S':'G')+b.members.join('')+(b.env?'*':''));
test('nobody fighting keeps the usual turn; ties favour the squad and stay together',()=>{
 assert.equal(initiativeOrder([op(50),op(50)],[foe(60,{mode:'patrol'})]),null);
 assert.deepEqual(shape(initiativeOrder([op(50),op(50)],[foe(50)])),['S01','G0*']);
});
test('a rival between two operatives splits them; neighbours share a block',()=>{
 assert.deepEqual(shape(initiativeOrder([op(70),op(40)],[foe(55),foe(50),foe(30)])),['S0','G01','S1','G2*']);
 assert.deepEqual(shape(initiativeOrder([op(40),op(70)],[foe(55)])),['S1','G0','S0','G*']);
 assert.deepEqual(shape(initiativeOrder([op(70),op(40,{hp:0,downed:true})],[foe(55)])),['S0','G0*']);
});
test('a newcomer never opens the round it joins, a known one does',()=>{
 assert.deepEqual(shape(initiativeOrder([op(50),op(50)],[foe(80)])),['S01','G*']);
 assert.deepEqual(shape(initiativeOrder([op(50),op(50)],[foe(80)],[0])),['G0','S01','G*']);
});
// Two fighters far from each other's sight: only the order matters here.
function battle(speeds,mobility){
 const s=makeSim(MAP,{mode:'turns'});s.state.guards.forEach((g,i)=>{if(i){g.hp=0;g.discovered=true;}});
 const g=s.state.guards[0];Object.assign(g,{ability:{...g.ability,mobility},engaged:true,mode:'combat',lastSeen:{x:g.x,y:g.y}});
 s.state.agents.forEach((a,i)=>{a.speed=speeds[i];});s.state.compromised=true;s.select(0);s.state.paused=false;return {s,g,t:s.state.turn};
}
const until=(s,done)=>{for(let i=0;i<400&&!done();i++)s.tick(.05);assert.ok(done());};
const keep=(s,g)=>{g.engaged=true;g.mode='combat';};
test('in combat each operative acts at their own moment with their own AP',()=>{
 const {s,g,t}=battle([70,40],55);assert.ok(s.endTurn());keep(s,g);
 for(let i=0;i<200&&t.round===1;i++){s.tick(.05);keep(s,g);}
 assert.equal(t.round,2);assert.equal(t.stage,'player');assert.equal(s.state.selected,0);
 const [vega,echo]=s.state.agents;assert.ok(vega.ap>0);assert.equal(echo.ap,0,'the slow one waits');
 assert.deepEqual(s.initiative().map(e=>e.side[0]+e.index+e.state),['s0now','g0next','s1next']);
 assert.ok(s.endTurn());assert.equal(t.stage,'enemy');assert.equal(vega.ap,0);assert.ok(guardActs(t,0));
 until(s,()=>t.stage==='player');assert.equal(t.round,2);assert.equal(s.state.selected,1);assert.ok(echo.ap>0);assert.equal(vega.ap,0);
 const saved=JSON.parse(JSON.stringify(s.snapshot()));assert.ok(s.restore(saved));assert.equal(s.state.turn.slot,2);
 s.endTurn();until(s,()=>s.state.turn.round===3);
});
test('when the fight dies down the usual turn returns with everyone ready',()=>{
 const {s,g,t}=battle([70,40],55);s.endTurn();for(let i=0;i<200&&t.round===1;i++){s.tick(.05);keep(s,g);}
 g.hp=0;g.discovered=true;s.endTurn();until(s,()=>t.stage==='player');if(t.round===2){s.endTurn();until(s,()=>t.round===3);}
 assert.equal(t.order,undefined);assert.ok(s.state.agents.every(a=>a.ap===a.apMax));assert.deepEqual(s.initiative(),[]);
});
test('speed is trained like any other attribute',()=>{
 assert.equal(speedFromCareer({},'Vega'),50);assert.equal(speedFromCareer({xp:100,attributeTraining:{spent:30,bonuses:{speed:2}}},'Vega'),52);
 assert.ok(speedFromCareer({},'merc-lince')>50);assert.equal(attributeUpgradeQuote({xp:100},'speed','Vega').value,50);
});
