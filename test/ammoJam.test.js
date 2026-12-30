import test from 'node:test';
import assert from 'node:assert/strict';
import {consumeRoundQuality,reloadSlotRounds,reconcileSlotRounds,slotRoundsByQuality,jamOccurs} from '../src/ammoJam.js';
import {gameShotRoll} from '../src/aimedShot.js';
import {reloadPlan,reloadMagazine,weaponJammed} from '../src/loadout.js';
import {MAP,makeSim} from '../src/sim.js';
const pistol=(slot)=>({activeSlot:'primary',slots:{primary:{weapon:'kyonshang',...slot}},get weapon(){return this.slots.primary.weapon;},get magazine(){return this.slots.primary.magazine;},set magazine(v){this.slots.primary.magazine=v;},get reserve(){return this.slots.primary.reserve;},set reserve(v){this.slots.primary.reserve=v;}});
test('the magazine fires in the order it was loaded; a reload puts the best reserve rounds next',()=>{
 const loadout=pistol({magazine:3,reserve:4,magazineRounds:['premium','surplus','standard'],reserveRounds:{surplus:2,standard:2}}),slot=loadout.slots.primary;
 const fire=()=>{const q=consumeRoundQuality(slot);slot.magazine--;return q;};
 assert.deepEqual([fire(),fire()],['premium','surplus']);
 assert.ok(reloadMagazine(loadout));
 assert.deepEqual(slot.magazineRounds,['standard','standard','standard','surplus','surplus']);
 assert.equal(slot.magazine,5);assert.equal(slot.reserve,0);assert.deepEqual(slot.reserveRounds,{});
});
test('rounds without a record are junk, and lost rounds leave the record',()=>{
 const slot=reconcileSlotRounds({magazine:3,reserve:5,magazineRounds:['premium','bogus'],reserveRounds:{premium:2,standard:9}});
 assert.deepEqual(slot.magazineRounds,['premium','surplus','surplus']);assert.deepEqual(slot.reserveRounds,{premium:2,standard:3});
 assert.deepEqual(slotRoundsByQuality(slot),{premium:3,surplus:2,standard:3});
 assert.deepEqual(slotRoundsByQuality({magazine:2,reserve:3}),{surplus:5},'an untracked weapon carries junk');
 assert.equal(consumeRoundQuality({magazine:4,reserve:0}),null,'untracked weapons never jam');
 assert.equal(consumeRoundQuality({magazine:0,reserve:0,magazineRounds:['premium']}),null);
 const fresh={magazine:0,reserve:2,magazineRounds:[],reserveRounds:{premium:1}};reloadSlotRounds(fresh,2);assert.deepEqual(fresh.magazineRounds,['premium','surplus']);
});
test('the jam roll is deterministic and follows the quality odds',()=>{
 const seed=1234;let surplus=0,premium=0;
 for(let i=0;i<2000;i++){if(jamOccurs('surplus',seed,i))surplus++;if(jamOccurs('premium',seed,i))premium++;}
 assert.ok(surplus>110&&surplus<220,'about 8% of junk rounds jam: '+surplus);
 assert.ok(premium<30,'premium rounds rarely jam: '+premium);
 assert.equal(jamOccurs('surplus',seed,7),gameShotRoll(seed,7,3)<8);
 assert.equal(jamOccurs('bogus',seed,0),false);
});
test('a reload clears a jam even with a full magazine and no reserve',()=>{
 const loadout=pistol({magazine:7,reserve:0,jammed:true});
 assert.deepEqual(reloadPlan(loadout),{ok:true,rounds:0,jammed:true,reason:null});
 assert.ok(reloadMagazine(loadout));assert.equal(weaponJammed(loadout),false);
 assert.equal(reloadPlan(loadout).reason,'full');
});
const armed=(quality)=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:1000});
 const slot=a.loadout.slots[a.loadout.activeSlot];slot.magazineRounds=Array(slot.magazine).fill(quality);slot.reserveRounds={[quality]:slot.reserve};
 return {s,a};
};
const settle=s=>{for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.1);};
test('in a mission, a bad round jams the weapon until it is reloaded',()=>{
 const {s,a}=armed('surplus');
 let seed=0;while(!jamOccurs('surplus',seed,0))seed++;
 s.state.combatRollSeed=seed;
 a.loadout.magazine--;a.loadout.slots[a.loadout.activeSlot].magazineRounds.pop();
 const magazine=a.loadout.magazine,shots=s.state.shots.length;
 assert.ok(s.attack(0));
 assert.equal(s.state.shots.length,shots,'a jam fires nothing');
 assert.equal(a.loadout.magazine,magazine-1,'the jammed round is wasted');
 assert.ok(weaponJammed(a.loadout));assert.equal(s.state.jams,1);
 settle(s);
 assert.equal(s.previewAttack(0).reason,'jammed');assert.equal(s.attack(0),false);
 const reload=s.previewReload(0);assert.ok(reload.ok);assert.ok(reload.jammed);
 assert.ok(s.reload(0));assert.equal(weaponJammed(a.loadout),false);
});
test('the first round of a full magazine always goes off',()=>{
 let seed=0;while(!jamOccurs('surplus',seed,0)||!jamOccurs('surplus',seed,1))seed++;
 const {s,a}=armed('surplus');s.state.combatRollSeed=seed;const shots=s.state.shots.length;
 assert.ok(s.attack(0));assert.equal(s.state.shots.length,shots+1);assert.equal(weaponJammed(a.loadout),false);
});
test('automation never jams, and untracked weapons never jam',()=>{
 let seed=0;while(!jamOccurs('surplus',seed,0))seed++;
 const {s,a}=armed('surplus');s.state.combatRollSeed=seed;s.state.reliableAmmo=true;
 const shots=s.state.shots.length;assert.ok(s.attack(0));assert.equal(s.state.shots.length,shots+1);assert.equal(weaponJammed(a.loadout),false);
 assert.equal(a.loadout.slots[a.loadout.activeSlot].magazineRounds.length,a.loadout.magazine,'the fired round still leaves the record');
 const plain=makeSim(MAP,{mode:'turns'}),b=plain.state.agents[0],g=plain.state.guards[0];
 Object.assign(b,{x:2.5,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:1000});plain.state.combatRollSeed=seed;
 const before=plain.state.shots.length;assert.ok(plain.attack(0));assert.equal(plain.state.shots.length,before+1);
});
