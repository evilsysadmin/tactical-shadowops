import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {STALK,armed,behind,stalkRoute,stalkStretch,stalks} from '../src/rivalStalk.js';
import {STEEL_REACH,steelOdds} from '../src/rivalSteel.js';
import {geometryFromMap} from '../src/geometry.js';
const ROOM=['##############','#............#','#..######....#','#............#','#............#','#..######....#','#............#','##############'];
const man=(x,y,o={})=>({x,y,hp:100,maxHp:100,rank:'veteran',steel:'bate',profile:{id:'gang-soldier',name:'Pandillero'},inventory:{equipment:[],rounds:0,keycards:0,medkits:0},...o});
const geo=geometryFromMap(ROOM,new Map(),{});
test('with a gun looking his way he goes round; without one he takes the short way',()=>{
 const g=man(11.5,3.5),a={x:2.5,y:3.5,hp:100,angle:0},length=r=>{let at=g,n=0;for(const p of r){n+=Math.hypot(p.x-at.x,p.y-at.y);at=p;}return n;};
 const free=stalkRoute(geo,g,a,{guns:[]}),wary=stalkRoute(geo,g,a,{guns:[a]});assert.ok(free.length&&wary.length);assert.ok(length(wary)>length(free));
 const seen=r=>r.filter(p=>geo.sight(a,p)).length;assert.ok(seen(wary)<seen(free),seen(wary)+' '+seen(free));for(const r of [free,wary])assert.ok(Math.hypot(r.at(-1).x-a.x,r.at(-1).y-a.y)<STEEL_REACH);
});
test('two of them do not come by the same side',()=>{
 const a={x:6.5,y:3.5,hp:100},g=man(11.5,3.5),mate=man(8.5,3.5),alone=stalkRoute(geo,g,a,{}).at(-1),pair=stalkRoute(geo,g,a,{mates:[mate]}).at(-1);
 assert.ok(alone.x>a.x);const side=p=>Math.atan2(p.y-a.y,p.x-a.x);assert.ok(Math.abs(side(pair))>.8,JSON.stringify(pair));
});
test('he waits behind the last corner, but not for ever',()=>{
 const g={x:0,y:0},route=[{x:1,y:0,seen:false},{x:2,y:0,seen:true},{x:3,y:0,seen:true},{x:4,y:0,seen:true}];
 assert.deepEqual(stalkStretch(g,route,2.2,{}),{route:[{x:1,y:0}],wait:false});const open=route.slice(1);
 assert.equal(stalkStretch({x:1,y:0},open,1.5,{hidden:true}).wait,true);assert.equal(stalkStretch({x:1,y:0},open,1.5,{hidden:true,holds:STALK.holds}).wait,false);
 assert.equal(stalkStretch({x:1,y:0},open,5,{hidden:true}).route.length,3,'close enough, he comes at once');
});
test('people with a gun shoot it out, and the reckless still run at you',()=>{
 assert.ok(stalks(man(1,1)));assert.equal(stalks(man(1,1,{inventory:{equipment:[{group:'weapons',id:'tt33',quantity:1}]}})),false);assert.equal(armed({hp:100,loadout:{}}),false);
 assert.ok(behind({x:0,y:1},{x:1,y:1,angle:0}));assert.equal(behind({x:2,y:1},{x:1,y:1,angle:0}),false);const g=man(1,1);assert.ok(steelOdds(g,{melee:60},{back:true})>steelOdds(g,{melee:60}));
});
test('in the field he gets there and strikes, losing sight on the way',()=>{
 const s=makeSim(ROOM,{mode:'turns',patrols:[[[11,3]]],objectiveTile:{x:12,y:6}}),g=s.state.guards[0],a=s.state.agents[0];s.state.agents[1].hp=0;s.state.combatRollSeed=5;Object.assign(a,{x:2.5,y:3.5,angle:0});
 Object.assign(g,man(11.5,3.5),{engaged:true,alerted:true,mode:'combat',lastSeen:{x:2.5,y:3.5},angle:Math.PI,route:[]});let hidden=0;
 for(let r=0;r<14&&a.hp===a.maxHp||r<1;r++){s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.05);if(!geo.sight(a,g))hidden++;}
 assert.ok(hidden>0,'went out of sight');assert.ok(s.state.swings>0,JSON.stringify([g.x,g.y,g.mode,g.stalk]));
});
test('an operative in the only doorway shuts it for whoever runs for help',()=>{
 const run=blocked=>{const s=makeSim(['##########','#...#....#','#........#','#...#....#','##########'],{mode:'turns',patrols:[[[6,2]],[[1,2]]],objectiveTile:{x:8,y:3}}),[g,friend]=s.state.guards,[a,b]=s.state.agents;b.hp=0;
  Object.assign(a,{x:4.5,y:blocked?2.5:1.5});if(!blocked)Object.assign(a,{x:8.5,y:1.5});Object.assign(friend,{x:1.5,y:2.5,route:[],angle:Math.PI});Object.assign(g,man(5.6,2.5,{rank:'rookie'}),{fleeing:1,alerted:true,route:[],angle:0});
  let near=9;s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player';i++){s.tick(.05);near=Math.min(near,Math.hypot(g.x-a.x,g.y-a.y));}return {near,x:g.x};};
 assert.ok(run(false).x<4.8,'free way');const shut=run(true);assert.ok(shut.near>.55&&shut.x>4.5,JSON.stringify(shut));
});
