import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
const settle=s=>{for(let i=0;i<600&&s.state.turn.stage!=='player';i++)s.tick(.05);};
function quiet(){const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const [a]=s.state.agents;a.x=2.5;a.y=4.5;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;
 for(const g of s.state.guards){g.hp=0;g.mode='down';g.discovered=true;g.missed=true;}return {s,a};}
test('undo steps back a move and refunds its AP, keeping object identity',()=>{
 const {s,a}=quiet();const guard=s.state.guards[0];
 assert.equal(s.previewUndo().reason,'none');
 assert.ok(s.order(4.5,4.5));settle(s);assert.ok(a.x>4);const spent=a.ap;assert.ok(spent<6);
 assert.equal(s.previewUndo().ok,true);assert.equal(s.undo(),true);
 assert.equal(a,s.state.agents[0],'same agent object');assert.equal(guard,s.state.guards[0]);
 assert.equal(a.x,2.5);assert.equal(a.ap,6);assert.equal(s.state.turn.stage,'player');
});
test('several steps undo in order, and the enemy phase clears history',()=>{
 const {s,a}=quiet();
 assert.ok(s.order(3.5,4.5));settle(s);assert.ok(s.toggleCrouch()!==false);
 assert.equal(s.previewUndo().steps,2);s.undo();s.undo();assert.equal(a.x,2.5);assert.equal(a.ap,6);
 assert.ok(s.order(3.5,4.5));settle(s);s.endTurn();settle(s);assert.equal(s.previewUndo().reason,'none');
});
test('no undo once a guard has noticed something',()=>{
 const s=makeSim(MAP,{mode:'turns'});s.sealDeployment();const [a]=s.state.agents;a.x=2.5;a.y=4.5;s.state.agents[1].x=1.5;s.state.agents[1].y=4.5;
 assert.ok(s.order(3.5,4.5));settle(s);s.state.guards[0].mode='suspect';
 assert.equal(s.previewUndo().reason,'noticed');assert.equal(s.undo(),false);
});
test('realtime has no undo and a save restore drops the history',()=>{
 assert.equal(makeSim(MAP,{mode:'realtime'}).previewUndo().reason,'mode');
 const {s}=quiet();const snap=s.snapshot();assert.ok(s.order(3.5,4.5));settle(s);s.restore(snap);assert.equal(s.previewUndo().reason,'none');
});
