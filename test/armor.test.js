import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {ARMORS,armorFactor,armorFor,armorOf,armoredDamage} from '../src/armor.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
import {ammoQuality} from '../src/ammunitionCatalog.js';
const through=(armor,caliber,quality)=>armorFactor(ARMORS[armor],caliber,quality)*(ammoQuality(quality)?.damage??1);
test('each round has its target',()=>{
 const nine='9 × 19 mm';
 assert.ok(through(undefined,nine,'hollow')>through(undefined,nine,'standard')&&through(undefined,nine,'standard')>through(undefined,nine,'piercing'),'bare: expanding first');
 assert.ok(through('plates',nine,'piercing')>through('plates',nine,'standard')&&through('plates',nine,'standard')>through('plates',nine,'hollow'),'plates: piercing first');
 assert.ok(armorFactor(ARMORS.vest,'.22 LR','standard')<armorFactor(ARMORS.vest,'.32 ACP','standard')&&armorFactor(ARMORS.vest,'.32 ACP','standard')<armorFactor(ARMORS.vest,nine,'standard'));
 assert.equal(armorFactor(ARMORS.plates,'5,7 × 28 mm','standard'),1);assert.equal(armorFactor(ARMORS.plates,'4,6 × 30 mm','standard'),1);
 assert.equal(armoredDamage(0,ARMORS.plates,nine),0);assert.equal(armoredDamage(1,ARMORS.plates,'.22 LR'),1);
});
test('gangs wear nothing, site security a vest, soldiers plates; old encounters stay as they were',()=>{
 assert.equal(armorFor('thug'),null);assert.equal(armorFor('biker'),null);assert.equal(armorFor('private-guard'),'vest');assert.equal(armorFor('soldier'),'plates');assert.equal(armorFor('toString'),null);
 assert.equal(createEnemyProfile(1,{tier:'consulate',seed:7}).armor,'plates');assert.equal(createEnemyProfile(1,{tier:'consulate'}).armor,undefined);
 assert.equal(createEnemyProfile(0,{tier:'street',seed:7}).armor,undefined);assert.equal(armorOf({}),null);assert.equal(armorOf({armor:'constructor'}),null);
});
function duel(armor){
 const s=makeSim(MAP,{mode:'turns'}),g=s.state.guards[0],a=s.state.agents[0];
 s.state.guards.forEach((x,i)=>{if(i){x.hp=0;x.discovered=true;}});Object.assign(a,{x:2.5,y:1.5});Object.assign(g,{x:4.5,y:1.5,armor,route:[]});s.select(0);s.state.combatRollSeed=5;return {s,g,a};
}
test('the preview and the shot agree, and only the torso is covered',()=>{
 const {s}=duel('plates'),bare=duel(undefined).s.previewAttack(0),p=s.previewAttack(0);
 assert.equal(p.damage,bare.damage);assert.equal(p.armor,'Placas');assert.ok(p.torsoDamage<p.damage);assert.equal(bare.armor,undefined);
 assert.equal(s.previewAimedAttack(0,'torso').normalDamage,p.torsoDamage);assert.equal(s.previewAimedAttack(0,'head').normalDamage,Math.round(p.damage*1.6));
 const seen=new Set();
 for(let seed=1;seed<80;seed++){
  const d=duel('plates');d.s.state.combatRollSeed=seed;assert.ok(d.s.attack(0,'single'));const shot=d.s.state.shots.at(-1);if(!shot.damage)continue;
  if(shot.critical)assert.ok(shot.damage>(shot.hitZone==='torso'?p.torsoDamage:p.damage));else assert.equal(shot.damage,shot.hitZone==='torso'?p.torsoDamage:p.damage);assert.equal(!!shot.absorbed,shot.hitZone==='torso');seen.add(shot.hitZone==='torso');
 }
 assert.equal(seen.size,2);
});
