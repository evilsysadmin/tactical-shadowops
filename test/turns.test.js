import test from 'node:test';import assert from 'node:assert/strict';import {MAP,makeSim} from '../src/sim.js';import {movementCost} from '../src/turns.js';
const setup=()=>{const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;return s;};const settle=s=>{for(let i=0;i<300&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
test('idle turn freezes time and guards; movement spends AP only for selected operative',()=>{const s=setup(),[a,b]=s.state.agents,guards=JSON.stringify(s.state.guards);s.tick(.1);assert.equal(s.state.time,0);assert.ok(s.order(4,1.5));assert.equal(a.ap,5);assert.equal(b.ap,6);assert.equal(s.order(5,1.5),false);assert.equal(s.endTurn(),false);settle(s);assert.equal(a.x,4);assert.equal(JSON.stringify(s.state.guards),guards);assert.equal(s.state.turn.stage,'player');});
test('enemy phase advances guards and restores AP once per round',()=>{const s=setup(),a=s.state.agents[0];s.toggleCrouch();assert.equal(a.ap,5);assert.ok(s.endTurn());assert.equal(s.endTurn(),false);assert.equal(s.order(4,1.5),false);const before=JSON.stringify(s.state.guards);settle(s);assert.notEqual(JSON.stringify(s.state.guards),before);assert.equal(s.state.turn.round,2);assert.equal(a.ap,6);});
test('unaffordable moves preserve routes and AP; group and queued commands excluded',()=>{const s=setup(),a=s.state.agents[0];a.ap=1;assert.equal(s.order(8.5,1.5),false);assert.equal(a.ap,1);assert.deepEqual(a.route,[]);s.select(-1);assert.equal(s.state.selected,0);assert.equal(s.order(3.5,1.5,true),false);assert.equal(s.hold(),false);});
test('door charge includes closed crossings; stance and manual door cost one',()=>{const s=setup(),a=s.state.agents[0];s.state.guards=[];Object.assign(a,{x:9.5,y:4.5});assert.ok(s.order(11.5,4.5));assert.equal(a.ap,3);settle(s);assert.equal(s.doorAt(10,4).open,true);assert.equal(a.x,11.5);assert.ok(s.interactDoor(10,4));assert.equal(a.ap,2);assert.equal(s.toggleCrouch(),true);assert.equal(a.ap,1);});
test('one paid shot does not automatically repeat; guards do not retaliate during player action',()=>{const s=setup(),a=s.state.agents[0],g=s.state.guards[0];Object.assign(a,{x:5.5,y:1.5});Object.assign(g,{x:7.5,y:1.5});assert.ok(s.attack(0));assert.equal(a.ap,4);assert.equal(g.hp,50);settle(s);assert.equal(g.hp,50);assert.equal(a.hp,100);assert.equal(s.state.playerShots,1);assert.ok(s.attack(0));assert.equal(g.hp,0);});
test('movement cost measures route not displacement and distinguishes crouch',()=>{const d={open:false},route=[{x:1,y:0},{x:1,y:1},{x:2,y:1}];const door=(x,y)=>x===1?d:null;assert.equal(movementCost({x:0,y:0},route,false,door).ap,3);assert.equal(movementCost({x:0,y:0},route,true,door).ap,4);});
test('realtime remains default and unaffected by turn restrictions',()=>{const s=makeSim(MAP);assert.equal(s.state.mode,'realtime');assert.equal(s.state.turn,null);assert.equal(s.endTurn(),false);s.select(-1);assert.equal(s.state.selected,-1);assert.ok(s.hold());});

test('Echo can move while Vega is moving, without opening other actions or the enemy phase',()=>{
 const s=setup(),[a,b]=s.state.agents,enemy=JSON.stringify(s.state.guards);
 assert.ok(s.order(7.5,1.5));
 s.tick(.1);const firstRoute=structuredClone(a.route),firstAP=a.ap;
 assert.ok(a.x>2.5&&a.route.length>0);
 assert.equal(s.order(5.5,1.5),false,'cannot replace a move already under way');
 s.select(1);
 assert.ok(s.canOrderMove());
 assert.equal(s.previewMove(7.5,1.5)?.reason,'crowded','destination already reserved by Vega');
 assert.equal(s.order(7.5,1.5),false);
 assert.equal(b.ap,6);
 assert.ok(s.previewMove(6.5,2.5)?.ok);
 assert.ok(s.order(6.5,2.5));
 assert.deepEqual(a.route,firstRoute);assert.equal(a.ap,firstAP);assert.ok(b.ap<6);
 const positions=[a.x,b.x];
 assert.equal(s.endTurn(),false);assert.equal(s.toggleCrouch(),false);assert.equal(s.previewUndo().ok,false);
 s.tick(.1);
 assert.ok(a.x>positions[0]&&b.x>positions[1],'both moves advance during the same step');
 settle(s);
 assert.equal(s.state.turn.stage,'player');assert.equal(s.state.turn.round,1);
 assert.equal(a.x,7.5);assert.equal(b.x,6.5);assert.equal(JSON.stringify(s.state.guards),enemy);
 assert.ok(s.undo(),'overlapping moves share the original undo checkpoint');
 assert.deepEqual(s.state.agents.map(o=>[o.x,o.y,o.ap]),[[2.5,1.5,6],[3.5,2.5,6]]);
});

test('a resolving shot does not admit a second operative movement',()=>{
 const s=setup(),[a,b]=s.state.agents,[g]=s.state.guards;
 Object.assign(a,{x:5.5,y:1.5});Object.assign(g,{x:7.5,y:1.5});
 assert.ok(s.attack(0));s.select(1);
 assert.equal(s.canOrderMove(),false);assert.equal(s.order(5,2.5),false);assert.equal(b.ap,6);
 settle(s);assert.ok(s.canOrderMove());
});