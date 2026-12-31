import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim} from '../src/sim.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
import {STEEL,STEEL_REACH,THROW,knivesLeft,steelLoot,resolveSteel,steelOdds,steelOf} from '../src/rivalSteel.js';
import {enemyEffectiveRange} from '../src/enemyGameDamage.js';
import {guardLook} from '../src/guardThreatVisual.js';
import {backRoute,pullsBack,shouts} from '../src/rivalHabits.js';
test('street gangs mix crude guns and melee, while payroll guards stay armed',()=>{
 const count={};for(let seed=1;seed<400;seed++)for(let i=0;i<4;i++)for(const tier of ['street','professional','private']){const e=createEnemyProfile(i,{tier,seed}),c=count[e.profile.id]??=[0,0];c[0]++;if(e.steel)c[1]++;}
 const share=id=>count[id][1]/count[id][0];assert.ok(share('thug')>.62&&share('thug')<.78);assert.ok(share('gang-soldier')>.47&&share('gang-soldier')<.63);for(const id of ['lieutenant','private-guard','patrol','veteran'])assert.equal(count[id][1],0,id);
});
test('a gun found or handed over comes before the stick',()=>{
 const g={steel:'bate',inventory:{equipment:[]}};assert.equal(steelOf(g).name,'Bate');assert.equal(enemyEffectiveRange(g),STEEL_REACH);assert.equal(steelOf({...g,inventory:{equipment:[{group:'weapons',id:'makarov',quantity:1}]}}),null);
 assert.equal(guardLook({...g,hp:100},6),'Un palo');assert.equal(guardLook({...g,hp:100},1),'Bate');
});
test('blows follow their weapon, and armour stops each in its own way',()=>{
 for(const id of Object.keys(STEEL)){const g={steel:id,rank:'veteran'},a={melee:50};let hits=0;for(let n=0;n<300;n++){const r=resolveSteel(g,a,null,99,n);if(!r.hit){assert.equal(r.damage,0);continue;}hits++;assert.ok(r.damage>=STEEL[id].low&&r.damage<=STEEL[id].high);const v=resolveSteel(g,a,'vest',99,n);assert.ok(v.damage<r.damage);assert.ok(resolveSteel(g,a,'plates',99,n).damage<=v.damage);}
  assert.ok(Math.abs(hits/3-steelOdds(g,a))<12,id);}
 assert.ok(steelOdds({steel:'bate',rank:'rookie'},{melee:80})<steelOdds({steel:'bate',rank:'elite'},{melee:40}));
});
function duel(steel,at){
 const s=makeSim(['############','#..........#','#..........#','#..........#','#..........#','#..........#','############'],{mode:'turns',patrols:[[[7,4]]],objectiveTile:{x:9,y:5}}),g=s.state.guards[0],a=s.state.agents[0];
 s.state.agents[1].hp=0;s.state.combatRollSeed=5;Object.assign(a,{x:2.5,y:4.5});Object.assign(g,{x:at,y:4.5,steel,inventory:{equipment:[],rounds:0,keycards:0,medkits:0},rank:'veteran',engaged:true,alerted:true,mode:'combat',lastSeen:{x:2.5,y:4.5},angle:Math.PI,route:[]});return {s,g,a};
}
const phase=s=>{s.endTurn();for(let i=0;i<400&&s.state.turn.stage!=='player'&&s.state.phase==='active';i++)s.tick(.05);};
test('he comes at you, and hits only once he is on you, without a shot',()=>{
 const {s,g,a}=duel('bate',7.5),from=Math.hypot(g.x-a.x,g.y-a.y);phase(s);const near=Math.hypot(g.x-a.x,g.y-a.y);assert.ok(near<from-1,from+' '+near);
 for(let i=0;i<5;i++)phase(s);assert.ok(Math.hypot(g.x-a.x,g.y-a.y)<=STEEL_REACH+.1);assert.ok(a.hp<100);assert.equal(s.state.shots.filter(x=>x.hostile).length,0);
});
test('old hands shout once, and leave when hurt; the rest do neither',()=>{
 const v={hp:40,maxHp:100,rank:'veteran',profile:{id:'soldier'}};assert.ok(shouts(v)&&pullsBack(v));assert.ok(!shouts({...v,shouted:true})&&!pullsBack({...v,backed:2})&&!pullsBack({...v,hp:80}));for(const x of [{rank:'rookie'},{profile:{id:'zealot'}},{hp:0}])assert.ok(!shouts({...v,...x})&&!pullsBack({...v,...x}));
 const wall={clearTravel:()=>true,sight:(p,t)=>!(p.x>3&&t.x<3)},route=backRoute(wall,{x:2.5,y:2.5},[{x:0,y:2.5}],p=>[p]);assert.ok(route.at(-1).x>3);assert.equal(backRoute({...wall,sight:()=>true},{x:2.5,y:2.5},[{x:0,y:2.5}],p=>[p]),null);
});
test('called for help, the gang still comes with what it has',()=>{
 let guns=0,all=0;for(let seed=1;seed<300;seed++){const e=createEnemyProfile(1,{tier:'street',seed,role:'reinforcement'});assert.equal(e.profile.id,'gang-soldier');all++;if(!e.steel)guns++;}assert.ok(guns/all>.3&&guns/all<.6);
});
test('throwing knives fly while they last, then it is hand to hand',()=>{
 const g={steel:'cuchillos',rank:'veteran',inventory:{equipment:[]}};assert.equal(knivesLeft(g),3);assert.equal(enemyEffectiveRange(g),THROW.reach);assert.equal(enemyEffectiveRange({...g,thrown:3}),STEEL_REACH);assert.equal(steelLoot(g),'cuchillo');assert.equal(knivesLeft({...g,steel:'bate'}),0);
 const near=steelOdds(g,{},{distance:2}),far=steelOdds(g,{},{distance:4}),safe=steelOdds(g,{},{distance:4,covered:true});assert.ok(near>far&&far>safe);
 const {s,g:man,a}=duel('cuchillos',6.0);let flew=0;for(let i=0;i<8;i++){const was=man.thrown??0;phase(s);if((man.thrown??0)>was){flew++;assert.equal(s.state.blow.thrown,true);}}
 assert.ok(flew>=1&&man.thrown<=3,String(man.thrown));assert.equal(s.state.shots.filter(x=>x.hostile).length,0);
});
