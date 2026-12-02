import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {carriedAccessoryPlan} from '../src/carriedLootUse.js';
import {collectedSalvage} from '../src/missionSalvage.js';
import {captureDeployment} from '../src/deploymentLoadout.js';
test('recovered accessory can be used by its carrier without duplication or new resources',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],b=sim.state.agents[1],g=sim.state.guards[0];
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId,recoveredEquipment:[{group:'accessories',id:'optic',quantity:1}]});
 a.loadout.magazine--;
 const before=a.loadout.magazine+a.loadout.reserve,mag=a.loadout.magazine;
 assert.equal(carriedAccessoryPlan(sim.state,b,'optic').ok,false);
 assert.equal(sim.previewLootAccessory('optic',0).ok,true);
 assert.equal(sim.useLootAccessory('optic',0),true);
 assert.equal(a.loadout.slots.primary.accessory,'optic');
 assert.equal(a.loadout.magazine+a.loadout.reserve,before);
 assert.equal(a.loadout.magazine,mag);
 assert.equal(sim.useLootAccessory('optic',0),false);
 assert.equal(captureDeployment(sim).Vega.primaryAccessory,undefined);
 assert.deepEqual(collectedSalvage(sim.state),[{group:'accessories',id:'optic',quantity:1}]);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.state.agents[0].loadout.slots.primary.lootAccessory,{guard:0,id:'optic'});
 assert.equal(sim.previewUndo().reason,'phase');
 // The committed equip action has a short animation before undo is legal.
 for(let i=0;i<10&&sim.state.turn.stage==='action';i++)sim.tick(.1);
 assert.equal(sim.state.turn.stage,'player');
 assert.ok(sim.undo());assert.equal(a.loadout.slots.primary.accessory,undefined);
});
