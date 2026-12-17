import test from 'node:test';
import assert from 'node:assert/strict';
import {reviveAp,reviveHealing} from '../src/skills.js';
import {skillBenefit} from '../src/hud.js';
import {makeSim,MAP} from '../src/sim.js';
import {BLEED} from '../src/noise.js';

test('medical training unlocks the one-AP revive without changing healing or ordinary skill costs',()=>{
 for(const medicine of [50,62,64])assert.equal(reviveAp({medicine}),2);
 for(const medicine of [65,70,85])assert.equal(reviveAp({medicine}),1);
 assert.equal(reviveAp({}),2);
 assert.match(skillBenefit('medicine',{medicine:65}),/Reanimar: 1 AP/);
 assert.doesNotMatch(skillBenefit('medicine',{medicine:64}),/Reanimar: 1 AP/);
});
function setup(mode='turns',medicine=65){
 const s=makeSim(MAP,{mode}),[a,b]=s.state.agents;
 s.sealDeployment();
 Object.assign(a,{x:2.5,y:4.5,ap:1,skills:{...a.skills,medicine}});
 Object.assign(b,{x:3.3,y:4.5,hp:0,downed:true,bleed:BLEED.rounds});
 a.loadout.medkits=1;
 return {s,a,b};
}
test('actual revive shares preview cost and still consumes a medkit; ordinary medics cannot afford it',()=>{
 const {s,a,b}=setup();
 assert.equal(s.previewRevive(0).ap,1);
 assert.equal(s.previewRevive(0).ok,true);
 assert.equal(s.revive(0),true);
 assert.equal(a.ap,0);assert.equal(a.loadout.medkits,0);
 assert.equal(b.hp,reviveHealing(a.skills));assert.equal(b.downed,false);
 const ordinary=setup('turns',64);
 assert.equal(ordinary.s.previewRevive(0).reason,'budget');
 assert.equal(ordinary.s.revive(0),false);
 assert.equal(ordinary.a.loadout.medkits,1);
 const noKit=setup();noKit.a.loadout.medkits=0;
 assert.equal(noKit.s.previewRevive(0).reason,'empty');
 const rt=setup('realtime');
 assert.equal(rt.s.previewRevive(0).ap,0);
});
