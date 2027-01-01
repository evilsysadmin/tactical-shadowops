import test from 'node:test';
import assert from 'node:assert/strict';
import {scenarioById} from '../src/scenarios.js';
import {isHeld} from '../src/heldRival.js';
import {missionReport} from '../src/report.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const held=(extra={},options={})=>{
 const s=scenarioById('hotel-v1').make({mode:'turns',encounterTier:'private',encounterSeed:7,...options}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(g,{x:a.x+.6,y:a.y,heldHp:60,hp:0,mode:'down',surrendered:true,rank:'regular',route:[],...extra});delete g.face;s.state.neutralized=1;s.state.surrenders=1;a.ap=a.apMax;return s;
};
const again=s=>{for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.05);s.state.agents[0].ap=s.state.agents[0].apMax;};
test('one question each: where the others are, or where the money is',()=>{
 const s=held();assert.ok(isHeld(s.state.guards[0]));assert.ok(s.ask(0,0,'patrols'));assert.equal(s.state.security.patrolsRevealed,true);again(s);
 assert.equal(s.ask(0,0,'money'),false);assert.equal(s.previewAsk(0,0,'money').reason,'already');
 const t=held();assert.ok(t.ask(0,0,'money'));const told=t.state.drawers.filter(d=>d.told);assert.equal(told.length,1);assert.equal(told[0].cash,Math.max(...t.state.drawers.map(d=>d.cash??0)));
 const u=held();assert.ok(u.restore(JSON.parse(JSON.stringify(t.snapshot()))));assert.equal(u.state.drawers.filter(d=>d.told).length,1);assert.equal(held().previewAsk(0,0,'toString'),null);
});
test('the proud say nothing, and the question is spent',()=>{
 const s=held({rank:'elite'});assert.ok(s.ask(0,0,'patrols'));assert.ok(!s.state.security.patrolsRevealed);assert.match(s.state.message,/no abre la boca/);again(s);assert.equal(s.ask(0,0,'patrols'),false);
});
test('whoever is let go is gone for good, is nobody\'s body, and sometimes meets a friend',()=>{
 const ends=new Set();for(const shots of [0,1,2]){const s=held();s.state.shotCount=shots;assert.ok(s.ask(0,0,'leave'));const g=s.state.guards[0];assert.ok(!isHeld(g)&&g.stashed);ends.add(s.state.guards.some(o=>o.mode==='investigate'));again(s);assert.equal(s.previewKnockout(0,0).ok,false);assert.equal(s.state.neutralized,1);s.endTurn();for(let i=0;i<300&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);assert.equal(g.hp,0);assert.ok(missionReport!==null);}
 assert.equal(ends.size,2);
});
test('the man the job is about is never let go',()=>{
 const j=SIDE_JOBS.find(j=>j.id==='mantis-garage-mark'),s=scenarioById(j.scenario).make({mode:'turns',plan:j.plan,encounterTier:'street',encounterSeed:7}),i=j.plan.guard,a=s.state.agents[0];
 Object.assign(s.state.guards[i],{x:a.x+.6,y:a.y,hp:0,mode:'down',surrendered:true});assert.equal(s.ask(0,i,'leave'),false);
});
