import test from 'node:test';import assert from 'node:assert/strict';import {MAP,makeSim} from '../src/sim.js';
import {guardDisrupted} from '../src/guardDisruption.js';
const setup=()=>{const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;return s;},settle=s=>{for(let i=0;i<30&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
test('individual reserve can be cancelled without AP farming and is not available in realtime',()=>{const s=setup(),[a,b]=s.state.agents;assert.ok(s.toggleOverwatch());assert.equal(a.ap,4);assert.equal(b.ap,6);assert.equal(a.overwatch,true);assert.ok(s.toggleOverwatch());assert.equal(a.ap,6);a.ap=1;assert.equal(s.toggleOverwatch(),false);assert.equal(a.ap,1);assert.equal(makeSim(MAP).toggleOverwatch(),false);});
test('reaction uses shared damage and fires once during enemy phase',()=>{const s=setup(),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,{x:2.5,y:4.5});s.state.guards=[g];assert.ok(s.toggleOverwatch());s.tick(.1);assert.equal(g.hp,100);assert.ok(s.endTurn());assert.equal(s.toggleOverwatch(),false);s.tick(.1);assert.equal(g.hp,50);assert.equal(s.state.playerShots,1);assert.equal(s.state.shots.find(x=>x.reaction).damage,50);assert.equal(a.overwatch,false);settle(s);assert.equal(g.hp,50);assert.equal(a.ap,6);});
test('blocked and distant enemies do not trigger; unused reservation expires',()=>{const s=setup(),a=s.state.agents[0];assert.ok(s.toggleOverwatch());s.state.guards=[];s.endTurn();settle(s);assert.equal(a.overwatch,false);assert.equal(a.ap,6);assert.equal(s.state.playerShots,0);});
test('newly visible target can trigger later in enemy phase and cover reduces hit probability',()=>{const s=setup(),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,{x:1.5,y:7.8});Object.assign(g,{x:12.5,y:7.8});s.state.guards=[g];s.toggleOverwatch();s.endTurn();s.tick(.1);assert.equal(s.state.playerShots,0);Object.assign(g,{x:4.2,y:7.8});s.tick(.1);assert.equal(g.hp,50);assert.equal(s.state.shots.find(x=>x.reaction).cover,'partial');});
test('two reserves choose living nearest targets, never shoot neutralized enemy',()=>{const s=setup(),[a,b]=s.state.agents,[g,h]=s.state.guards;Object.assign(a,{x:2.5,y:4.5});Object.assign(b,{x:2.6,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:50});Object.assign(h,{x:6.5,y:4.5});s.state.guards=[g,h];s.toggleOverwatch();s.select(1);s.toggleOverwatch();s.endTurn();s.tick(.1);assert.equal(g.hp,0);assert.equal(h.hp,50);assert.equal(s.state.playerShots,2);});

test('a surviving reaction impact disrupts for the current phase only',()=>{
 const s=setup(),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});s.state.guards=[g];
 assert.ok(s.toggleOverwatch());assert.ok(s.endTurn());s.tick(.1);
 assert.ok(g.hp>0);assert.equal(guardDisrupted(g,1),true);
 assert.equal(s.state.shots.find(x=>x.reaction).disrupted,true);
 assert.equal(s.state.playerShots,1);
 for(let i=0;i<30&&s.state.turn.stage==='enemy'&&s.state.phase==='active';i++){assert.ok(!g.tacticalStep);s.tick(.1);}
 assert.equal(s.state.turn.round,2);assert.equal(Object.hasOwn(g,'disruptedRound'),false);
});
test('a defeated target never acquires the temporary reaction status',()=>{
 const s=setup(),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});g.hp=1;s.state.guards=[g];
 assert.ok(s.toggleOverwatch());assert.ok(s.endTurn());s.tick(.1);
 assert.equal(g.hp,0);assert.equal(Object.hasOwn(g,'disruptedRound'),false);
 assert.equal(s.state.shots.find(x=>x.reaction).disrupted,undefined);
});
