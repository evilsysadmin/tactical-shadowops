import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
const setup=()=>{const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;return s;};
const settle=s=>{for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.1);};
test('attack preview is read-only and shows conditional damage and hit chance',()=>{
 const s=setup(),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,{x:2.5,y:4.5});
 const before=JSON.stringify(s.state),p=s.previewAttack(0);assert.ok(p.ok);assert.equal(p.ap,2);assert.equal(p.distance,3);assert.equal(p.damage,50);assert.equal(p.remainingHp,null);assert.ok(p.hitChance>0&&p.hitChance<100);assert.equal(JSON.stringify(s.state),before);
 assert.ok(s.attack(0));assert.equal(a.ap,p.available-p.ap);assert.equal(g.hp,50);assert.equal(s.previewAttack(0),null);settle(s);
 const q=s.previewAttack(0);assert.equal(q.neutralizes,false);assert.ok(s.attack(0));assert.equal(g.hp,0);settle(s);assert.equal(s.previewAttack(0),null);
});
test('blocked vision and insufficient AP reject without damage or cost',()=>{
 const s=setup(),a=s.state.agents[0],g=s.state.guards[0];assert.equal(s.previewAttack(0).reason,'blocked');assert.equal(s.attack(0),false);
 Object.assign(g,{x:18.5,y:4.5});assert.equal(s.previewAttack(0).reason,'blocked');Object.assign(g,{x:5.5,y:4.5});Object.assign(a,{x:2.5,y:4.5,ap:1});
 assert.equal(s.previewAttack(0).reason,'budget');assert.equal(s.attack(0),false);assert.equal(g.hp,100);assert.equal(a.ap,1);
});
test('targets beyond optimum are attackable with clear sight and lower expected damage',()=>{
 const map=['############','#..........#','#..........#','#..........#','############'];
 const s=makeSim(map,{mode:'turns',patrols:[[[9,1]]],objectiveTile:{x:10,y:1}}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:1.5});Object.assign(g,{x:9.5,y:1.5});const p=s.previewAttack(0);
 assert.ok(p.ok);assert.ok(p.distance>p.optimal);assert.ok(p.hitChance>0);assert.ok(p.damage<50);
});
test('closed door occludes preview and opening makes target available',()=>{const s=setup(),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,{x:9.5,y:4.5});Object.assign(g,{x:11.5,y:4.5});assert.equal(s.previewAttack(0).reason,'blocked');assert.ok(s.interactDoor(10,4));assert.ok(s.previewAttack(0).ok);});
test('preview excluded during enemy phase and in realtime',()=>{const s=setup();s.endTurn();assert.equal(s.previewAttack(0),null);assert.equal(makeSim(MAP).previewAttack(0),null);});
