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

test('field equip preserves readable markings of the actual recovered unit across restore',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:1}],weaponConditions:{sidearm:[42]},weaponMarkings:{sidearm:['none']},rounds:0,keycards:0,medkits:0}});
 const p=sim.previewSearch(0);assert.equal(p.choices[0].name,'Arma sin identificar');
 assert.ok(sim.searchBody(0,{guard:0,ids:[p.choices[0].uid]}));
 assert.match(sim.state.message,/Arma sin identificar/);assert.doesNotMatch(sim.state.message,/Beretta/);
 assert.ok(sim.useLootWeapon('sidearm',0));
 assert.equal(a.loadout.slots.primary.markingVisibility,'none');
 assert.match(sim.state.message,/Arma sin identificar/);assert.doesNotMatch(sim.state.message,/Beretta/);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.equal(fresh.state.agents[0].loadout.slots.primary.markingVisibility,'none');
 assert.deepEqual(collectedSalvage(fresh.state),[{group:'weapons',id:'sidearm',quantity:1}]);
});
