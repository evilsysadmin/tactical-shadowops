import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {configureWeapon} from '../src/loadout.js';
import {carriedRoundsEvidence} from '../src/deploymentRounds.js';
import {slotRoundsByQuality} from '../src/ammoJam.js';
// An operative deploys with a mixed .25 load, then picks up an enemy gun.
const field=()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 assert.ok(configureWeapon(a.loadout,'primary','kyonshang'));
 Object.assign(a.loadout.slots.primary,{magazine:3,reserve:4,magazineRounds:['hollow','standard','surplus'],reserveRounds:{premium:2,surplus:2}});
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:1}]});
 return {sim,a};
};
test('rounds set aside for a picked-up weapon keep their quality, and come home with it',()=>{
 const {sim,a}=field();
 assert.ok(sim.useLootWeapon('sidearm',0));
 const swapped=a.loadout.slots.primary;
 assert.deepEqual(swapped.lootWeapon.roundQualities,{'.25 ACP':{premium:2,surplus:2}});
 assert.deepEqual(swapped.lootWeapon.original.magazineRounds,['hollow','standard','surplus'],'the stowed magazine stays as loaded');
 assert.deepEqual(carriedRoundsEvidence([a])['.25 ACP'],{hollow:1,standard:1,premium:2,surplus:3});
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.state.agents[0].loadout.slots.primary.lootWeapon.roundQualities,{'.25 ACP':{premium:2,surplus:2}});
});
test('restoring the stowed weapon gives its rounds back with their quality',()=>{
 const {sim,a}=field();
 assert.ok(sim.useLootWeapon('sidearm',0));
 for(let i=0;i<10&&sim.state.turn.stage!=='player';i++)sim.tick(.1);
 a.ap=6;assert.ok(sim.restoreStowed('primary',0));
 const back=a.loadout.slots.primary;
 assert.equal(back.weapon,'kyonshang');assert.equal(back.reserve,4);
 assert.deepEqual(back.reserveRounds,{premium:2,surplus:2});
 assert.deepEqual(slotRoundsByQuality(back),{hollow:1,standard:1,premium:2,surplus:3});
});
test('a picked-up weapon of the same caliber loads the set-aside rounds, best first',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(a.loadout.slots.primary,{magazineRounds:Array(a.loadout.slots.primary.magazine).fill('standard'),reserveRounds:{premium:3}});
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId,recoveredEquipment:[{group:'weapons',id:'glock17',quantity:1}]});
 const reserve=a.loadout.slots.primary.reserve;
 assert.ok(sim.useLootWeapon('glock17',0),sim.previewLootWeapon('glock17',0).reason);
 const slot=a.loadout.slots.primary;
 assert.equal(slot.reserve,reserve);assert.deepEqual(slot.magazineRounds,[]);
 assert.deepEqual(slot.reserveRounds,reserve>3?{premium:3,surplus:reserve-3}:{premium:reserve});
});
test('fitting an accessory in the field keeps the round record',async()=>{
 const {carriedAccessoryPlan}=await import('../src/carriedLootUse.js');
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0],slot=a.loadout.slots.primary;
 Object.assign(slot,{magazineRounds:Array(slot.magazine).fill('premium'),reserveRounds:{standard:slot.reserve}});
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId,recoveredEquipment:[{group:'accessories',id:'suppressor',quantity:1}]});
 const plan=carriedAccessoryPlan(sim.state,a,'suppressor');
 assert.ok(plan.ok,plan.reason);
 const moved=slot.magazine-plan.slot.magazine;
 assert.deepEqual(plan.slot.magazineRounds,slot.magazineRounds.slice(0,plan.slot.magazine));
 assert.deepEqual(plan.slot.reserveRounds,moved?{premium:moved,standard:slot.reserve}:{standard:slot.reserve});
});
