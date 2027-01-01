import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARACTERS,characterOf,reachBonus} from '../src/pistolCharacter.js';
import {makeSim} from '../src/sim.js';
import {ARMORY,weaponDefinition} from '../src/loadout.js';
import {aimedShotQuote,basicCritical} from '../src/aimedShot.js';
const guns=ARMORY.filter(w=>w.category!=='none').map(w=>[w.id,w]);
test('every handgun has one character and no long gun has any',()=>{
 for(const [id,w] of guns)assert.equal(!!characterOf(id).id,w.category==='pistols',id);
});
test('each caliber with several handguns offers a real choice',()=>{
 const by={};for(const [id,w] of guns)if(w.category==='pistols')(by[w.caliber]??=[]).push(characterOf(id).id);
 for(const [caliber,list] of Object.entries(by))if(list.length>1)assert.ok(new Set(list).size>1,caliber);
});
test('every character gives something and takes something',()=>{
 const {keen,stopper,steady,pocket}=CHARACTERS;
 assert.ok(keen.aimed>0&&keen.draw>1);assert.ok(stopper.topple>0&&stopper.kick>1);assert.ok(steady.kick<1&&steady.aimed<0&&steady.luck<0);assert.ok(pocket.draw===0&&pocket.far<0);
 assert.equal(reachBonus('ppk',1.5,2.9),10);assert.equal(reachBonus('ppk',2.5,2.9),0);assert.equal(reachBonus('ppk',5,2.9),-8);assert.equal(reachBonus('mp5',1,5),0);
});
test('a keen gun finds the gap more often',()=>{
 const c={distance:3,range:5,cover:'none',damage:30};
 assert.equal(aimedShotQuote('head',{...c,critical:CHARACTERS.keen.aimed}).criticalChance-aimedShotQuote('head',c).criticalChance,14);
 assert.equal(basicCritical('torso',6),false);assert.equal(basicCritical('torso',6,CHARACTERS.keen.luck),true);assert.equal(basicCritical('head',99,-3),true);
});
test('in the field: a pocket gun comes out for free, a keen one takes longer',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const ap=id=>{const s=makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}}),a=s.state.agents[0];a.loadout.slots.secondary.weapon=id;return s.previewEquip('secondary',0)?.ap;};
 assert.equal(ap('ppk'),0);assert.equal(ap('makarov'),1);assert.equal(ap('luger'),2);
});
test('in the field: a stopper leaves some of those it hits off balance, a steady gun does not',()=>{
 const map=['########','#......#','#......#','#......#','########'];
 const shaken=id=>{let hits=0,down=0;for(let seed=1;seed<400;seed++){
  const s=makeSim(map,{mode:'turns',patrols:[[[4,1]]],objectiveTile:{x:6,y:1}}),a=s.state.agents[0],g=s.state.guards[0];
  const def=weaponDefinition(id);a.loadout.slots[a.loadout.activeSlot].weapon=id;assert.ok(def);g.hp=1000;delete g.armor;s.state.combatRollSeed=seed;if(!s.attack(0))continue;
  const shot=s.state.shots.at(-1);if(shot.actualDamage>0&&!shot.critical){hits++;if(shot.disrupted)down++;}}return hits?down/hits:null;};
 const rate=shaken('m1911');assert.ok(rate>.25&&rate<.55,String(rate));assert.equal(shaken('cz75'),0);
});
