import test from 'node:test';
import assert from 'node:assert/strict';
import {LIMB,aimWound,isBleeding,legPace,limbWords,limbsAfter,normalizeLimbs,rivalHit,sparedDamage} from '../src/limbWounds.js';
import {deathChance} from '../src/casualties.js';
import {movementCost} from '../src/turns.js';
import {operativeSpeed,guardSpeed} from '../src/initiative.js';
import {paceFactor} from '../src/enemyRanks.js';
import {wearStep,wearFilterMarkup} from '../src/weaponWear.js';
import {makeSim} from '../src/sim.js';
test('each part leaves its own mark, and a critical leaves a worse one',()=>{
 assert.deepEqual(limbsAfter(null,'arms'),{arms:1});assert.deepEqual(limbsAfter({arms:1},'arms'),{arms:2});assert.deepEqual(limbsAfter({arms:2},'arms',true),{arms:2});
 assert.deepEqual(limbsAfter(null,'legs',true),{legs:2});assert.equal(limbsAfter(null,'torso'),null);assert.deepEqual(limbsAfter({legs:1},'torso',true),{legs:1,bleeding:true});
 assert.equal(limbsAfter(null,'head',true),null);assert.equal(normalizeLimbs({arms:-3,legs:'2',bleeding:1}),null);assert.deepEqual(normalizeLimbs({arms:9}),{arms:2});
});
test('a hurt arm aims worse and a hurt leg walks less and acts later',()=>{
 const unit={hp:50,speed:50,limbs:{arms:1,legs:2,bleeding:true},ability:{mobility:50}};
 assert.equal(aimWound(unit),LIMB.aim);assert.equal(operativeSpeed(unit),50-2*LIMB.speed);assert.equal(guardSpeed(unit),50-2*LIMB.speed);assert.equal(paceFactor(unit),.5);
 const walk=pace=>movementCost({x:0,y:0},[{x:3,y:0}],false,()=>null,pace).ap;assert.equal(walk(1),2);assert.equal(walk(legPace(unit)),4);
 assert.deepEqual(limbWords(unit),['Sangra','Brazo tocado','Pierna rota']);assert.equal(isBleeding({...unit,hp:0}),false);assert.deepEqual(limbWords({hp:9}),[]);
});
test('the better the rival, the more often it hurts badly',()=>{
 const rate=rank=>{let n=0;for(let z=0;z<100;z++)for(let r=0;r<100;r++)if(rivalHit(rank,z<8?'head':'torso',r).critical)n++;return n/100;};
 assert.ok(rate('rookie')<4&&rate('rookie')<rate('veteran')&&rate('veteran')<rate('elite')&&rate('elite')<15);
 assert.deepEqual(rivalHit('rookie','head',60),{critical:false,zone:'torso'});
});
test('nobody in good shape drops to one lucky round; somebody already hurt can',()=>{
 assert.equal(100-sparedDamage({hp:100,maxHp:100},180),LIMB.spare);assert.equal(sparedDamage({hp:100,maxHp:100},40),40);assert.equal(sparedDamage({hp:40,maxHp:100},180),180);
 assert.ok(deathChance({zone:'torso',critical:true})>deathChance({zone:'torso'}));
});
test('rivals land criticals on the squad and a healthy operative survives every one',()=>{
 let criticals=0,marks=0;for(let seed=1;seed<260;seed++){
  const sim=makeSim(['##########','#........#','#........#','#........#','##########'],{mode:'turns',patrols:[[[4,2]],[[8,1]]],objectiveTile:{x:7,y:3}}),s=sim.state;s.combatRollSeed=seed;const g=s.guards[0],a=s.agents[0];g.rank='elite';Object.assign(g,{x:a.x+1.2,y:a.y,angle:Math.PI,cooldown:0,engaged:true,mode:'combat'});sim.endTurn();
  for(let i=0;i<40&&s.turn.stage==='enemy'&&s.phase==='active';i++){const before=s.agents.map(o=>o.hp),n=s.shotCount;sim.tick(.1);if(s.shotCount===n)continue;
   for(const shot of s.shots.filter(x=>x.hostile&&x.id===s.shotCount&&x.critical)){criticals++;if(before[shot.targetIndex]>=50)assert.ok(s.agents[shot.targetIndex].hp>=1);}}
  marks+=s.agents.filter(o=>o.limbs).length;
 }
 assert.ok(criticals>0,'criticals '+criticals);assert.ok(marks>0,'marks '+marks);
});
test('a repair wipes the picture as much as it mends the gun',()=>{
 for(let c=1;c<=100;c++)assert.ok(wearStep(c)<=wearStep(c-1));assert.equal(wearStep(100),0);assert.equal(wearStep(95),0);assert.equal(wearStep(0),12);
 assert.ok(wearStep(80)>0,'Joaquim leaves it decent, not new');assert.ok(wearStep(23)-wearStep(45)>=2&&wearStep(45)-wearStep(75)>=3);
 const film=step=>Number(/k1="1.5"/.test(wearFilterMarkup(step,1))&&/type="saturate" values="([\d.]+)"/.exec(wearFilterMarkup(step,1))[1]);for(let s=1;s<=12;s++)assert.ok(film(s)<=(s>1?film(s-1):1));
 const seeds=step=>wearFilterMarkup(step,2).match(/seed="\d+"/g).join();assert.equal(seeds(3),seeds(11),'the same patches, only fainter');
});
