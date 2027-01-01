import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS} from '../src/pistolCharacter.js';
import {CRITICAL,basicCritical,aimedShotQuote,basicHitZone,resolveAimedShot,gameShotRoll} from '../src/aimedShot.js';
import {makeSim} from '../src/sim.js';
import {guardDisrupted} from '../src/guardDisruption.js';
const context={skill:50,distance:4,range:5,cover:'none',damage:30};
test('localized fictional rolls depend on training, game weapon range and distance',()=>{
 const p=aimedShotQuote('torso',context);
 assert.equal(p.ap,3);
 assert.ok(aimedShotQuote('torso',{...context,skill:80}).hitChance>p.hitChance);
 assert.ok(aimedShotQuote('torso',{...context,distance:6,range:8}).hitChance>aimedShotQuote('torso',{...context,distance:6,range:5}).hitChance);
 assert.ok(aimedShotQuote('torso',{...context,distance:7}).hitChance<p.hitChance);
 assert.ok(aimedShotQuote('torso',{...context,cover:'partial'}).hitChance<p.hitChance);
 assert.equal(aimedShotQuote('torso',{...context,cover:'full'}).hitChance,0);
 assert.equal(aimedShotQuote('unknown',context),null);
 assert.deepEqual([0,75,85,95].map(basicHitZone),['torso','head','arms','legs']);
 assert.equal(resolveAimedShot(p,0,99).damage,30);
 assert.equal(resolveAimedShot(p,0,0).damage,45);
 assert.equal(resolveAimedShot(p,99,0).damage,0);
 assert.equal(gameShotRoll(123,1,0),gameShotRoll(123,1,0));
});
test('aimed action uses one round and three AP; preview and invalid selection do not mutate',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const sim=makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const a=sim.state.agents[0],g=sim.state.guards[0];g.x=4.5;g.y=1.5;
 const before=JSON.stringify(sim.snapshot()),p=sim.previewAimedAttack(0,'torso');
 assert.ok(p.ok);assert.equal(JSON.stringify(sim.snapshot()),before);
 assert.equal(sim.aimedAttack(0,'unknown'),false);assert.equal(JSON.stringify(sim.snapshot()),before);
 sim.state.combatRollSeed=123;
 const expected=resolveAimedShot(p,gameShotRoll(123,0,0),gameShotRoll(123,0,1));
 const ammo=a.loadout.magazine,ap=a.ap,hp=g.hp;
 assert.ok(sim.aimedAttack(0,'torso'));
 assert.equal(a.ap,ap-3);assert.equal(a.loadout.magazine,ammo-1);
 assert.equal(g.hp,Math.max(0,hp-expected.damage));
 assert.equal(sim.state.shots.at(-1).aimed,true);
 assert.equal(sim.state.shots.at(-1).hitZone,expected.zone);
 assert.equal(sim.state.shots.at(-1).critical,expected.critical);
});

 test('ordinary and localized shot results report actual events without changing damage or AP',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const make=()=>makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const basic=make(),a=basic.state.agents[0],g=basic.state.guards[0];basic.state.combatRollSeed=11848;
 g.hp=1;assert.ok(basic.attack(0));
 assert.match(basic.state.message,/Vega · 1 impacto · 1 daño · .+ · Vigilante (muerto|herido, fuera de combate)/);
 assert.equal(a.ap,4);assert.equal(g.hp,0);
 const aimed=make(),plan=aimed.previewAimedAttack(0,'torso');
 let seed=0;while(gameShotRoll(seed,0,0)<plan.hitChance)seed++;
 aimed.state.combatRollSeed=seed;
 assert.ok(aimed.aimedAttack(0,'torso'));
 assert.match(aimed.state.message,/Vega · Disparo localizado fallido/);
 assert.equal(aimed.state.shots.at(-1).actualDamage,0);
 assert.equal(aimed.state.agents[0].ap,3);
});

test('critical disruption survives a snapshot and expires at the next player round',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const make=()=>makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const sim=make(),plan=sim.previewAimedAttack(0,'torso'),g=sim.state.guards[0];
 let seed=0;while(seed<100000&&!(gameShotRoll(seed,0,0)<plan.hitChance&&gameShotRoll(seed,0,1)<plan.criticalChance))seed++;
 assert.ok(seed<100000);sim.state.combatRollSeed=seed;
 assert.ok(sim.aimedAttack(0,'torso'));assert.ok(g.hp>0);
 assert.equal(guardDisrupted(g,1),true);
 assert.equal(sim.state.shots.at(-1).disrupted,true);
 assert.match(sim.state.message,/Desestabilizado/);
 const restored=make();assert.ok(restored.restore(sim.snapshot()));
 const rg=restored.state.guards[0];assert.equal(guardDisrupted(rg,1),true);
 for(let i=0;i<10&&restored.state.turn.stage==='action';i++)restored.tick(.1);
 assert.ok(restored.endTurn());
 for(let i=0;i<30&&restored.state.turn.stage==='enemy';i++){
  restored.tick(.1);
  assert.ok(!rg.tacticalStep,'temporary state prevents optional tactical repositioning');
 }
 assert.equal(restored.state.turn.round,2);assert.equal(guardDisrupted(rg,2),false);
 assert.equal(Object.hasOwn(rg,'disruptedRound'),false);
});

test('aimed fire costs one additional action point and cannot borrow reserved budget',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const sim=makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const a=sim.state.agents[0];a.ap=2;
 assert.equal(sim.previewAttack(0).ap,2);
 assert.ok(sim.previewAttack(0).ok);
 assert.equal(sim.previewAimedAttack(0,'torso').ap,3);
 assert.equal(sim.previewAimedAttack(0,'torso').reason,'budget');
 const before=JSON.stringify(sim.snapshot());
 assert.equal(sim.aimedAttack(0,'torso'),false);
 assert.equal(JSON.stringify(sim.snapshot()),before);
 a.ap=3;assert.ok(sim.previewAimedAttack(0,'torso').ok);
 assert.ok(sim.aimedAttack(0,'torso'));assert.equal(a.ap,0);
});

test('marksmanship specialization changes only the fictional action cost at the skill threshold',()=>{
 const ordinary=aimedShotQuote('torso',{...context,skill:64});
 const trained=aimedShotQuote('torso',{...context,skill:65});
 assert.equal(ordinary.ap,3);assert.equal(trained.ap,2);
 assert.equal(ordinary.normalDamage,trained.normalDamage);
 assert.equal(ordinary.criticalDamage,trained.criticalDamage);
 assert.equal(aimedShotQuote('torso',{...context,skill:NaN}).ap,3);
});
test('trained aimed action uses its quoted AP and one round, with ordinary validation intact',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const s=makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const a=s.state.agents[0];a.skills.marksmanship=65;a.ap=2;
 const ammo=a.loadout.magazine;
 const before=JSON.stringify(s.snapshot()),plan=s.previewAimedAttack(0,'torso');
 assert.ok(plan.ok);assert.equal(plan.ap,2);assert.equal(JSON.stringify(s.snapshot()),before);
 s.state.combatRollSeed=123;
 assert.ok(s.aimedAttack(0,'torso'));assert.equal(a.ap,0);assert.equal(a.loadout.magazine,ammo-1);
 assert.equal(s.state.playerShots,1);
});

test('a shot to the head always hurts more, and a critical there most of all',()=>{
 const torso=aimedShotQuote('torso',context),head=aimedShotQuote('head',context);
 assert.equal(head.normalDamage,48);assert.equal(head.criticalDamage,72);assert.ok(head.normalDamage>torso.criticalDamage);assert.ok(head.hitChance<torso.hitChance);
});
test('a plain shot that lands on the head is a critical and shakes the rival',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const make=()=>makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}});
 const chance=make().previewAttack(0).hitChance;
 const seedFor=want=>{for(let n=0;n<100000;n++){const zone=basicHitZone(gameShotRoll(n,0,2)),lands=gameShotRoll(n,0,3)<chance;if(lands&&want(zone,gameShotRoll(n,0,1)))return n;}throw Error('no seed');};
 const shoot=seed=>{const sim=make(),g=sim.state.guards[0];g.hp=1000;delete g.armor;sim.state.combatRollSeed=seed;const plan=sim.previewAttack(0);assert.ok(sim.attack(0));return {sim,g,plan,shot:sim.state.shots.at(-1)};};
 const plain=shoot(seedFor((z,r)=>z==='legs'&&!basicCritical(z,r))),head=shoot(seedFor(z=>z==='head')),luck=shoot(seedFor((z,r)=>z==='legs'&&r<CRITICAL.luck+CHARACTERS.steady.luck));
 assert.equal(plain.shot.critical,false);assert.equal(plain.shot.actualDamage,plain.plan.damage);
 for(const hit of [head,luck]){assert.equal(hit.shot.critical,true);assert.equal(hit.shot.actualDamage,hit.plan.criticalRound);assert.equal(guardDisrupted(hit.g,1),true);assert.match(hit.sim.state.message,/Crítico/);}
});
