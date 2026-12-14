import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeRecoveredObjects,collectedSalvage} from '../src/missionSalvage.js';
import {carriedLoot,looseCarriedLoot} from '../src/carriedLoot.js';
import {carriedLoad} from '../src/carriedLoad.js';
test('two recovered objects, one fitted: only one appears in loose storage',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredObjects:makeRecoveredObjects(0,a.serviceId??a.name,[{group:'weapons',id:'sidearm',quantity:2}])});
 const before=carriedLoad(a,carriedLoot(sim.state,a));
 assert.equal(looseCarriedLoot(sim.state,a)[0].quantity,2);
 assert.ok(sim.useLootWeapon('sidearm',0));
 assert.equal(looseCarriedLoot(sim.state,a)[0].quantity,1);
 assert.equal(carriedLoot(sim.state,a)[0].quantity,2);
 assert.deepEqual(carriedLoad(a,carriedLoot(sim.state,a)),before);
 assert.equal(collectedSalvage(sim.state)[0].quantity,2);
 for(let i=0;i<10&&sim.state.turn.stage==='action';i++)sim.tick(.1);
 a.ap=a.apMax;assert.ok(sim.restoreStowed('primary',0));
 assert.equal(looseCarriedLoot(sim.state,a)[0].quantity,2);
});
test('equipped reservations are scoped to owner and source, including legacy records',()=>{
 const a={name:'Vega',loadout:{slots:{primary:{lootWeapon:{guard:0,id:'sidearm'},lootAccessory:{guard:1,id:'optic'}}}}};
 const g={hp:0,searched:true,salvageRecovered:true,recoveredBy:'Vega'};
 const state={guards:[{...g,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:1}]},{...g,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:1},{group:'accessories',id:'optic',quantity:1}]}]};
 assert.deepEqual(looseCarriedLoot(state,a).map(({group,id,quantity})=>({group,id,quantity})),[{group:'weapons',id:'sidearm',quantity:1}]);
 assert.equal(carriedLoot(state,a).length,2);
 assert.deepEqual(looseCarriedLoot(state,{name:'Echo'}),[]);
});
