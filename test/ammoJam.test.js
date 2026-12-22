import test from 'node:test';
import assert from 'node:assert/strict';
import {consumeRoundQuality,jamOccurs,slotAmmoMix} from '../src/ammoJam.js';
import {gameShotRoll} from '../src/aimedShot.js';
import {reloadPlan,reloadMagazine,weaponJammed} from '../src/loadout.js';
import {MAP,makeSim} from '../src/sim.js';
test('operatives burn their worst rounds first; field rounds are junk',()=>{
 // Five rounds, three of them from the warehouse: two were picked up in the field.
 const slot={magazine:2,reserve:3,ammoMix:slotAmmoMix({premium:2,surplus:1,standard:0})};
 assert.deepEqual(slot.ammoMix,{surplus:1,premium:2});
 const fire=()=>{const q=consumeRoundQuality(slot);if(slot.magazine===0){slot.magazine=slot.reserve;slot.reserve=0;}slot.magazine--;return q;};
 assert.deepEqual([fire(),fire()],['surplus','surplus'],'field rounds are fired as junk');
 assert.deepEqual(slot.ammoMix,{surplus:1,premium:2});
 assert.deepEqual([fire(),fire(),fire()],['surplus','premium','premium']);
 // Rounds lost elsewhere leave the mix, worst first.
 const short={magazine:1,reserve:0,ammoMix:{surplus:2,standard:1}};
 assert.equal(consumeRoundQuality(short),'standard');
 assert.equal(consumeRoundQuality({magazine:0,reserve:0,ammoMix:{premium:1}}),null);
 assert.equal(consumeRoundQuality({magazine:4,reserve:0}),null,'weapons without a mix never jam');
});
test('the jam roll is deterministic and follows the quality odds',()=>{
 const seed=1234;let surplus=0,premium=0;
 for(let i=0;i<2000;i++){if(jamOccurs('surplus',seed,i))surplus++;if(jamOccurs('premium',seed,i))premium++;}
 assert.ok(surplus>250&&surplus<470,'about 18% of junk rounds jam: '+surplus);
 assert.ok(premium<30,'premium rounds rarely jam: '+premium);
 assert.equal(jamOccurs('surplus',seed,7),gameShotRoll(seed,7,3)<18);
 assert.equal(jamOccurs('bogus',seed,0),false);
});
test('a reload clears a jam even with a full magazine and no reserve',()=>{
 const loadout={activeSlot:'primary',slots:{primary:{weapon:'kyonshang',magazine:7,reserve:0,jammed:true}},get weapon(){return this.slots.primary.weapon;},get magazine(){return this.slots.primary.magazine;},set magazine(v){this.slots.primary.magazine=v;},get reserve(){return this.slots.primary.reserve;},set reserve(v){this.slots.primary.reserve=v;}};
 assert.deepEqual(reloadPlan(loadout),{ok:true,rounds:0,jammed:true,reason:null});
 assert.ok(reloadMagazine(loadout));assert.equal(weaponJammed(loadout),false);
 assert.equal(reloadPlan(loadout).reason,'full');
});
test('in a mission, a bad round jams the weapon until it is reloaded',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:1000});
 // Find a mission seed whose first round jams, with nothing but junk loaded.
 let seed=0;while(!jamOccurs('surplus',seed,0))seed++;
 s.state.combatRollSeed=seed;
 const slot=a.loadout.slots[a.loadout.activeSlot];slot.ammoMix={surplus:slot.magazine+slot.reserve};
 const magazine=a.loadout.magazine,shots=s.state.shots.length;
 assert.ok(s.attack(0));
 assert.equal(s.state.shots.length,shots,'a jam fires nothing');
 assert.equal(a.loadout.magazine,magazine-1,'the jammed round is wasted');
 assert.ok(weaponJammed(a.loadout));assert.equal(s.state.jams,1);
 for(let i=0;i<20&&s.state.turn.stage!=='player';i++)s.tick(.1);
 assert.equal(s.previewAttack(0).reason,'jammed');assert.equal(s.attack(0),false);
 const reload=s.previewReload(0);assert.ok(reload.ok);assert.ok(reload.jammed);
 assert.ok(s.reload(0));assert.equal(weaponJammed(a.loadout),false);
});
test('weapons with no record of their rounds never jam',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];
 Object.assign(a,{x:2.5,y:4.5});Object.assign(g,{x:5.5,y:4.5,hp:1000});
 s.state.combatRollSeed=0;const shots=s.state.shots.length;
 assert.ok(s.attack(0));assert.equal(s.state.shots.length,shots+1);assert.equal(weaponJammed(a.loadout),false);
});
