import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {ARMORY,configureWeapon,weaponDefinition} from '../src/loadout.js';
import {KICK,hasOwnRecoil,kickPenalty,recoilWords} from '../src/recoil.js';
const setup=model=>{const s=makeSim(MAP,{mode:'turns'});s.state.combatRollSeed=11848;const a=s.state.agents[0],g=s.state.guards[0];assert.ok(configureWeapon(a.loadout,'primary',model));Object.assign(a,{x:2.5,y:4.5,ap:12,apMax:12});Object.assign(g,{hp:900});return {s,a,g};};
const settle=s=>{for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.1);};
test('a gun that kicks sits worse in the hand: the Tokarev is a handful, a .22 is not',()=>{
 const w=weaponDefinition;
 assert.ok(w('tt33').recoil>w('makarov').recoil&&w('tt33').handling<w('makarov').handling);
 assert.ok(w('detective').recoil>w('sw-10').recoil,'the short revolver jumps more than the long one');
 assert.ok(w('ppsh').recoil<w('tt33').recoil,'the same round in a heavy gun');
 assert.ok(w('glock17-22').recoil<w('glock17').recoil);
 for(const x of ARMORY)assert.ok(x.recoil>0&&x.recoil<=100&&x.handling>=5&&x.handling<=95,x.id);
 assert.equal(recoilWords(w('tt33').recoil),'Pega castañazos');assert.equal(recoilWords(8),'Ni se nota');
});
test('each shot in the same turn pays for the ones before, by how hard the gun kicks',()=>{
 const lost=model=>{const {s}=setup(model),first=s.previewAttack(0);assert.equal(first.kick,undefined);assert.ok(s.attack(0));settle(s);const second=s.previewAttack(0);assert.equal(first.hitChance-second.hitChance,second.kick??0);
  const aimed=s.previewAimedAttack(0,'torso');assert.ok(aimed.hitChance<=second.hitChance+8);return second.kick??0;};
 assert.equal(lost('tt33'),kickPenalty(76,1));assert.equal(lost('tt33'),11);assert.equal(lost('makarov'),9,'a stopper jumps more');assert.equal(lost('glock17-22'),0,'a steady gun hardly moves');
 assert.equal(kickPenalty(80,9),kickPenalty(80,KICK.most),'it stops getting worse');assert.ok(kickPenalty(80,1,true)<kickPenalty(80,1),'a knee on the ground helps');
});
test('the sights are back next turn, and a saved mission remembers the last shot',()=>{
 const {s,a}=setup('tt33');assert.ok(s.attack(0));settle(s);const kick=s.previewAttack(0).kick;assert.ok(kick>0);
 const again=makeSim(MAP,{mode:'turns'});assert.notEqual(again.restore(JSON.parse(JSON.stringify(s.snapshot()))),false);assert.equal(again.previewAttack(0).kick,kick);
 s.state.turn.round++;assert.equal(s.previewAttack(0).kick,undefined);assert.equal(a.kickShots,1);
});
test('no gun is left without its own recoil',()=>{assert.deepEqual(ARMORY.filter(w=>!hasOwnRecoil(w.id)).map(w=>w.id),[]);});

test('within its class a gun that kicks harder reaches further, and no handgun out-ranges a rifle',async()=>{
 const {reachWithRecoil,REACH}=await import('../src/recoil.js'),{ARMORY}=await import('../src/loadout.js');
 for(const kind of Object.keys(REACH)){assert.ok(reachWithRecoil(kind,20,4)<reachWithRecoil(kind,45,4)&&reachWithRecoil(kind,45,4)<reachWithRecoil(kind,60,4),kind);assert.equal(reachWithRecoil(kind,REACH[kind].even,4),4);}
 assert.equal(reachWithRecoil('shotguns',94,2.2),2.2,'pellets follow their own rule');
 const top=kind=>Math.max(...ARMORY.filter(w=>w.category===kind).map(w=>w.range)),low=Math.min(...ARMORY.filter(w=>w.category==='rifles').map(w=>w.range));
 assert.ok(top('pistols')<low&&top('smgs')<low);
});
