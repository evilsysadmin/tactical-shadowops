import test from 'node:test';import assert from 'node:assert/strict';import {makeGeometry} from '../src/geometry.js';import {attackProtection,protectedDamage} from '../src/cover.js';import {MAP,makeSim} from '../src/sim.js';
const p=(x,y)=>({x,y});
test('arcade cover is directional, does not stack and does not bypass full occlusion',()=>{const g=makeGeometry(8,8,[{x:3,y:3,w:1,h:1},{x:3.1,y:3.1,w:.8,h:.8}]);const target=p(4.5,4.2);assert.equal(attackProtection(g,p(1,4.2),target).kind,'partial');assert.equal(attackProtection(g,p(6,4.2),target).kind,'none');assert.equal(attackProtection(g,p(1,4.2),p(6,4.2)).kind,'none');assert.equal(attackProtection(g,p(1,3.5),p(5,3.5)).kind,'full');assert.equal(protectedDamage(50,attackProtection(g,p(1,4.2),target)),25);});
test('closed door is full cover and opened door restores clear sight',()=>{const doors=new Map([['2,2',{open:false}]]),g=makeGeometry(6,5,[],doors);assert.equal(attackProtection(g,p(1,2.5),p(4,2.5)).kind,'full');doors.get('2,2').open=true;assert.equal(attackProtection(g,p(1,2.5),p(4,2.5)).kind,'none');});
test('actual mission furniture reduces hit chance; flank removes cover',()=>{const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,p(1.5,7.8));Object.assign(g,p(4.2,7.8));s.state.combatRollSeed=11848;const before=JSON.stringify(s.state),plan=s.previewAttack(0);assert.ok(plan.ok);assert.equal(plan.cover,'partial');assert.equal(plan.damage,50);assert.equal(plan.remainingHp,null);assert.ok(plan.hitChance<80);assert.equal(JSON.stringify(s.state),before);assert.ok(s.attack(0));assert.equal(g.hp,50);assert.equal(a.ap,4);assert.equal(s.state.shots.at(-1).cover,'partial');for(let j=0;j<5;j++)s.tick(.1);Object.assign(a,p(4.2,8.8));const flank=s.previewAttack(0);assert.equal(flank.cover,'none');assert.equal(flank.damage,50);});
test('enemy fire respects directional cover in turns',()=>{const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,p(4.2,7.8));Object.assign(g,p(1.5,7.8),{engaged:true});s.state.guards=[g];s.state.combatRollSeed=11848;assert.ok(s.endTurn());s.tick(.1);assert.equal(a.hp,82,"a patrol gun at 55 % bites a little less");assert.equal(s.state.shots.at(-1).damage,18);});
test('realtime fire also takes cover into account',()=>{const s=makeSim(MAP),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,p(1.5,7.8));Object.assign(g,p(4.2,7.8));s.state.guards=[g];s.state.combatRollSeed=11848;assert.ok(s.attack(0));s.state.paused=false;s.tick(.1);assert.equal(g.hp,50);});

test('a guard in an open doorway can be attacked; empty magazine is distinct from blocked vision',()=>{
 const s=makeSim(MAP,{mode:'turns',openDoors:[[10,4]]});s.state.combatRollSeed=11848;const a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,p(9.5,4.5));Object.assign(g,p(10.5,4.5));
 assert.ok(s.doorAt(10,4).open);assert.ok(s.sight(a,g));assert.equal(s.previewAttack(0).ok,true);
 a.loadout.magazine=0;assert.equal(s.previewAttack(0).reason,'ammo');assert.equal(s.attack(0),false);
 assert.equal(a.ap,a.apMax);a.loadout.magazine=2;
 assert.ok(s.attack(0));assert.ok(g.hp<100);assert.equal(a.loadout.magazine,1);
});
