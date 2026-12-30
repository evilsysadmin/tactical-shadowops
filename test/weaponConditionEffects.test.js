import test from 'node:test';import assert from 'node:assert/strict';
import {conditionEffects,conditionImpression,conditionEffectText,wornDamage,guardGunCondition} from '../src/weaponConditionEffects.js';
import {createEnemyProfile,PAID_CONDITION} from '../src/enemyProfiles.js';
import {bodyLootChoices} from '../src/bodyLootSelection.js';
import {initializeWeaponInstances} from '../src/weaponInstances.js';
import {MAP,makeSim} from '../src/sim.js';
const p=(x,y)=>({x,y});
function duel(own,theirs){
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,p(1.5,7.8));Object.assign(g,p(3.6,7.8));s.state.guards=[g];s.state.combatRollSeed=11848;
 a.loadout.slots[a.loadout.activeSlot].condition=own;
 const id=g.inventory.equipment[0].id;g.inventory.weaponConditions={[id]:[theirs]};
 return {s,a,g};
}
test('every point below a sound gun costs accuracy, damage and reliability',()=>{
 for(const free of [80,95,100,undefined,null,140,'50'])assert.deepEqual(conditionEffects(free),{hit:0,damage:1,jam:0});
 for(let c=79;c>0;c--){const now=conditionEffects(c),worse=conditionEffects(c-1);assert.ok(worse.hit>=now.hit&&worse.damage<now.damage&&worse.jam>=now.jam);}
 assert.deepEqual(conditionEffects(0),{hit:30,damage:.7,jam:22});
 assert.equal(conditionEffectText(90),'');assert.match(conditionEffectText(40),/−15 acierto · −15 % daño · se encasquilla 5,5 %/);
});
test('the same gun in better shape is a better gun, basic or aimed',()=>{
 const quote=c=>{const {s}=duel(c,90);return [s.previewAttack(0),s.previewAimedAttack(0,'torso')];};
 const [good,goodAim]=quote(85),[bad,badAim]=quote(30);
 assert.equal(good.wear,undefined);assert.equal(good.hitChance-bad.hitChance,bad.wear.hit);
 assert.ok(bad.damage<good.damage);assert.ok(badAim.hitChance<goodAim.hitChance&&badAim.normalDamage<goodAim.normalDamage);
});
test('a wreck jams on clean rounds; a sound gun does not',()=>{
 const jams=c=>{let n=0;for(let seed=1;seed<=150;seed++){const {s}=duel(c,90);s.state.combatRollSeed=seed*7919;s.state.agents[0].loadout.magazine--;s.attack(0);n+=s.state.jams??0;}return n;};
 assert.equal(jams(85),0);const wreck=jams(5);assert.ok(wreck>12&&wreck<50,String(wreck));
});
test('looting gives an impression, never the figure',()=>{
 const words=[10,40,60,80,95].map(conditionImpression);assert.equal(new Set(words).size,5);
 for(const w of words)assert.doesNotMatch(w,/\d|%/);
 const [choice]=bodyLootChoices([{uid:'a',group:'weapons',id:'tt33',condition:41}]);
 assert.equal(choice.impression,'Muy castigada');assert.equal(choice.condition,undefined);
});
test('nobody early carries a gun near new, and the crew starts with worn pistols',()=>{
 for(let seed=1;seed<80;seed++)for(let i=0;i<8;i++){
  for(const tier of ['street','bikers'])assert.ok((guardGunCondition(createEnemyProfile(i,{tier,seed}))??0)<=80);
  const guard=createEnemyProfile(i,{tier:'professional',seed}),band=PAID_CONDITION[guard.profile.id],c=guardGunCondition(guard);
  assert.ok(c>=band.min&&c<=band.max);
 }
 for(const item of initializeWeaponInstances({kyonshang:2}).ledger.items)assert.ok(item.condition<70);
});
test('the damage on show is the one a worn gun really does',()=>{
 assert.equal(wornDamage(28,35),23);assert.equal(wornDamage(28,80),28);assert.equal(wornDamage(28,undefined),28);
});
