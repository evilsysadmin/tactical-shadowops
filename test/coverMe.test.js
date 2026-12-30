import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {bracedAngle} from '../src/coverSpot.js';
import {COVER_ME,guardPinned,coverMeLabel} from '../src/coverMe.js';
const ROOM=['############','#E.........#','#..........#','#....F.....#','#..........#','#.........D#','############'];
const make=()=>{const sim=makeSim(ROOM,{mode:'turns',thinWalls:[],vents:[],furniture:[{x:5,y:3,frame:'desk',w:.86,h:.7}],objectiveTile:{x:10,y:5},exitTile:{x:1,y:1},patrols:[[[8,2]]],security:{sensors:[],terminals:[],computers:[],alarms:[],breakers:[],locks:[]}});
 const [a,b]=sim.state.agents;Object.assign(a,{x:3.5,y:4.5});Object.assign(b,{x:4.5,y:1.5});Object.assign(sim.state.guards[0],{x:8.5,y:2.5,angle:0});sim.state.selected=0;sim.state.combatRollSeed=11848;return sim;};
const settle=sim=>{for(let i=0;i<200&&sim.state.turn.stage!=='player';i++)sim.tick(.05);};
test('one order moves the runner, spends the partner and hands over control',()=>{
 const sim=make(),[a,b]=sim.state.agents,g=sim.state.guards[0],ammo=b.loadout.magazine,plan=sim.previewCoverMe(4.5,3.5,[g]);
 assert.equal(plan.ok,true);assert.match(coverMeLabel(plan,sim.state.agents),/^Cúbreme · .+ corre \d AP · .+ cubre 3 AP y 3 balas$/);
 const ap=[a.ap,b.ap];assert.equal(sim.coverMe(4.5,3.5,[g]),true);
 assert.deepEqual([a.ap,b.ap],[ap[0]-plan.ap,ap[1]-COVER_ME.ap]);assert.equal(b.loadout.magazine,ammo-3);assert.equal(sim.state.selected,1);
 assert.equal(g.hp,100);assert.ok(guardPinned(g,1));assert.ok(g.engaged);
 settle(sim);assert.ok(Math.hypot(a.x-4.5,a.y-3.5)<.05);assert.equal(sim.previewUndo().ok,false);
});
test('the pair can leapfrog in the same turn',()=>{
 const sim=make(),g=sim.state.guards[0];assert.ok(sim.coverMe(4.5,2.5,[g]));settle(sim);
 const back=sim.previewCoverMe(5.5,1.5,[g]);assert.equal(back.mover,1);assert.equal(back.partner,0);assert.equal(back.ok,true);
});
test('a pinned rival hits less and is free again next turn',()=>{
 const hits=pin=>{let n=0;for(let s=1;s<=60;s++){const sim=make(),g=sim.state.guards[0],b=sim.state.agents[1];sim.state.combatRollSeed=s*7919;b.x=6;g.angle=Math.PI;g.engaged=true;g.halted=true;g.mode='combat';g.lastSeen={x:b.x,y:b.y};if(pin){g.pinnedRound=1;g.disruptedRound=1;}
  sim.endTurn();for(let i=0;i<200&&sim.state.turn.round===1;i++)sim.tick(.05);if(sim.state.agents.some(a=>a.hp<a.maxHp))n++;assert.equal(guardPinned(g,sim.state.turn.round),false);assert.equal(g.pinnedRound,undefined);}return n;};
 const free=hits(false),pinned=hits(true);assert.ok(pinned<free*.8,free+' free, '+pinned+' pinned');
});
test('it explains what is missing',()=>{
 const sim=make(),g=sim.state.guards[0],b=sim.state.agents[1],why=()=>sim.previewCoverMe(4.5,3.5,[g]).reason;
 assert.equal(sim.previewCoverMe(4.5,3.5,[]).reason,'no-threat');b.ap=2;assert.equal(why(),'partner-ap');b.ap=6;b.loadout.magazine=2;assert.equal(why(),'ammo');
 b.hp=0;assert.equal(why(),'no-partner');assert.equal(sim.coverMe(4.5,3.5,[g]),false);assert.equal(sim.state.shotCount,0);
});
test('a missed shot at a rival already fighting cannot be undone',()=>{
 const sim=make(),g=sim.state.guards[0];g.engaged=true;g.mode='combat';sim.state.compromised=true;sim.state.selected=1;
 assert.ok(sim.attack(0,'single'));settle(sim);assert.equal(sim.previewUndo().ok,false);
});
test('both end low behind their own cover, watching the pinned rival',()=>{
 const sim=make(),[a,b]=sim.state.agents,g=sim.state.guards[0],towards=p=>Math.atan2(g.y-p.y,g.x-p.x);Object.assign(b,{x:4.5,y:1.5});a.brace={x:3.5,y:4.5,angle:0};
 assert.ok(sim.coverMe(4.5,3.5,[g]));assert.equal(bracedAngle(a),null,'still running');assert.ok(Math.abs(bracedAngle(b)-towards(b))<1e-9,'the partner has the wall');
 settle(sim);assert.ok(Math.abs(bracedAngle(a)-Math.atan2(2.5-3.5,8.5-4.5))<1e-9,'behind the desk');
});
test('nobody crouches in the open',()=>{
 const sim=make(),[a,b]=sim.state.agents,g=sim.state.guards[0];Object.assign(b,{x:7.5,y:3.5});assert.ok(sim.coverMe(3.5,2.5,[g]));settle(sim);assert.equal(bracedAngle(a),null);assert.equal(bracedAngle(b),null);
});
