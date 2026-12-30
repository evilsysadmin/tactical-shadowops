import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {weaponRange} from '../src/perks.js';
// One operative, one guard in range, the magazine loaded with one kind of round.
const loaded=(quality)=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:1000});
const slot=a.loadout.slots[a.loadout.activeSlot];slot.magazineRounds=Array(slot.magazine).fill(quality);slot.reserveRounds={};
 s.state.reliableAmmo=true;s.state.combatRollSeed=11848;
 return {s,a,g};
};
test('expanding rounds hit harder and reach less; the shot matches its preview',()=>{
 const base=loaded('standard'),hollow=loaded('hollow');
 const p0=base.s.previewAttack(0),p1=hollow.s.previewAttack(0);
 assert.equal(p1.damage,Math.round(p0.damage*1.4));
 assert.ok(weaponRange(hollow.a)<weaponRange(base.a));
 assert.ok(hollow.s.attack(0));assert.equal(hollow.g.hp,1000-p1.damage);
});
test('subsonic rounds make a quieter report; premium reaches further',()=>{
 const base=loaded('standard'),quiet=loaded('subsonic');
 base.s.attack(0);quiet.s.attack(0);
 const report=s=>s.state.noises.filter(n=>n.kind==='shot').at(-1).radius;
 assert.ok(Math.abs(report(quiet.s)-report(base.s)*.6)<1e-9);
 assert.ok(weaponRange(loaded('premium').a)>weaponRange(base.a));
});
test('the top round decides: a mixed magazine changes as it empties',()=>{
 const {s,a}=loaded('standard'),slot=a.loadout.slots[a.loadout.activeSlot];
 slot.magazineRounds=['hollow',...slot.magazineRounds.slice(1)];
 const first=s.previewAttack(0).damage;s.attack(0);
 for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.1);
 assert.ok(s.previewAttack(0).damage<first,'after the expanding round, service rounds follow');
});
test('a suppressor muffles any round; with subsonic rounds the shot is barely audible',()=>{
 const report=(quality,suppressor)=>{
  const {s,a}=loaded(quality);a.loadout.slots[a.loadout.activeSlot].weapon='m1911';if(suppressor)a.loadout.slots[a.loadout.activeSlot].accessory='suppressor';
  assert.ok(s.attack(0));return s.state.noises.filter(n=>n.kind==='shot').at(-1).radius;
 };
 const open=report('standard',false),muffled=report('standard',true),quiet=report('subsonic',false),silent=report('subsonic',true);
 assert.ok(Math.abs(muffled-open*.25)<1e-9,'the suppressor alone: a quarter of the report');
 assert.ok(Math.abs(quiet-open*.6)<1e-9);
 assert.ok(Math.abs(silent-open*.25*.3)<1e-9,'subsonic through a suppressor: '+silent);
 assert.ok(silent<2.6,'quieter than a footstep');
});
