import test from 'node:test';
import assert from 'node:assert/strict';
import {DOG,dogSees} from '../src/securityDog.js';
import {dogMotionFrame} from '../src/securityDogArt.js';
import {makeSim} from '../src/sim.js';
import {levelById,makeLevel} from '../src/levels.js';
import {guardInventory} from '../src/missionSalvage.js';
import {steelLoot,steelReach} from '../src/rivalSteel.js';
const make=()=>makeLevel(levelById('garage-v1'),makeSim,{mode:'turns',encounterTier:'street',encounterSeed:12});
const pass=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.1);};
test('dogs scent crouching or disguised operatives nearby, but do not sense through walls',()=>{
 const dog={x:5,y:5,angle:0,hp:65},a={x:3,y:5,hp:100,crouch:true,disguised:true};
 assert.equal(dogSees(dog,a,{sight:()=>true,clearSight:()=>false}),true);
 assert.equal(dogSees(dog,a,{sight:()=>false,clearSight:()=>false}),false);
 assert.equal(dogSees(dog,{...a,hidden:0},{sight:()=>true,clearSight:()=>true}),false);
});
test('a dog rushes a nearby operative, barks, and supplies no human loot',()=>{
 const s=make(),g=s.state.guards.find(g=>g.dog),i=s.state.guards.indexOf(g),a=s.state.agents[0];
 assert.ok(g);assert.equal(g.hp,DOG.hp);assert.equal(steelReach(g),DOG.reach);assert.equal(steelLoot(g),null);
 assert.deepEqual(guardInventory(i,g),{equipment:[],rounds:0,keycards:0,medkits:0});
 s.state.guards.filter(o=>o!==g).forEach(o=>{o.hp=0;o.missed=true;o.discovered=true;});
 Object.assign(a,{x:20.5,y:6.5,crouch:true,disguised:true});
 pass(s);assert.equal(s.state.compromised,true);assert.ok(g.barking);assert.equal(a.disguised,false);assert.ok(g.x>18.5);
 if(s.state.phase==='active')pass(s);assert.ok(s.state.swings>0);
 const t=make();assert.ok(t.restore(s.snapshot()));assert.equal(t.state.guards[i].dog,true);
 g.hp=0;Object.assign(a,{x:g.x,y:g.y});assert.notEqual(s.previewSearch(0,{guard:i})?.ok,true);assert.notEqual(s.previewDisguise(0)?.guard,i);
});
test('dogs cannot open a shut door or be intimidated into surrender',()=>{
 const s=makeSim(['#########','#E..+..D#','#.......#','#########'],{mode:'turns',patrols:[[[5,1],[6,1]]],dogPatrols:[0],objectiveTile:{x:7,y:1},exitTile:{x:1,y:1}});
 const g=s.state.guards[0],a=s.state.agents[0];Object.assign(a,{x:3.5,y:1.5});Object.assign(g,{lastSeen:{x:a.x,y:a.y},engaged:true,mode:'combat'});
 assert.equal(s.previewIntimidate(0).ok,false);assert.equal(s.previewAimedAttack(0,'torso'),null);
 pass(s);assert.equal(s.doorAt(4,1).open,false);
});

test('dogs have distinct directional alert, gait, sniff, attack and down frames',()=>{
 for(let d=0;d<8;d++){const angle=d*Math.PI/4;assert.equal(dogMotionFrame(angle,0),d*8);
  assert.deepEqual([.08,.26,.43,.61].map(n=>dogMotionFrame(angle,n,{moving:true})),[1,2,3,4].map(n=>d*8+n));
  assert.equal(dogMotionFrame(angle,0,{sniffing:true}),d*8+5);assert.equal(dogMotionFrame(angle,0,{attacking:true}),d*8+6);assert.equal(dogMotionFrame(angle,0,{attacking:true,down:true}),d*8+7);
 }
 assert.equal(dogMotionFrame(0,.4,{moving:true,reduced:true}),1);
});
