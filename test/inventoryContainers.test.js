import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {makeRecoveredObjects,collectedSalvage,collectedWeaponConditions} from '../src/missionSalvage.js';
import {containerItems,looseContainerItems,containerSummary,containerMovePlan} from '../src/inventoryContainers.js';
import {carriedLoad} from '../src/carriedLoad.js';
import {carriedLoot,looseCarriedLoot} from '../src/carriedLoot.js';
const fixture=()=>{
 const sim=makeSim(MAP,{mode:'turns'}),[a,b]=sim.state.agents,g=sim.state.guards[0];
 Object.assign(b,{x:a.x+.1,y:a.y});
 for(const unit of [a,b]){unit.loadout.medkits=0;unit.jammers=0;unit.smokes=0;unit.lures=0;}
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredObjects:makeRecoveredObjects(0,a.serviceId??a.name,[{group:'weapons',id:'sidearm',quantity:2},{group:'accessories',id:'optic',quantity:1}],[{model:'sidearm',condition:21},{model:'sidearm',condition:79}])});
 return {sim,a,b,g};
};
test('assigning storage changes location only, respects capacity and survives reload and undo',()=>{
 const {sim,a,g}=fixture(),[one,two,three]=g.recoveredObjects.map(o=>o.uid),load=carriedLoad(a,carriedLoot(sim.state,a)),salvage=collectedSalvage(sim.state),conditions=collectedWeaponConditions(sim.state);
 assert.ok(sim.moveContainerItem(one,'vest',0));assert.equal(containerSummary(sim.state,a).find(c=>c.id==='vest').used,4);
 assert.equal(sim.previewContainerMove(two,'vest',0).reason,'capacity');
 assert.ok(sim.moveContainerItem(three,'pockets',0));
 assert.deepEqual(carriedLoad(a,carriedLoot(sim.state,a)),load);assert.deepEqual(collectedSalvage(sim.state),salvage);assert.deepEqual(collectedWeaponConditions(sim.state),conditions);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.equal(containerItems(fresh.state,fresh.state.agents[0]).find(i=>i.uid===three).container,'pockets');
 assert.ok(sim.undo());assert.equal(containerItems(sim.state,a).find(i=>i.uid===three).container,null);
});
test('equipped items are protected, another carrier cannot move them, and transfer releases the old container',()=>{
 const {sim,a,b,g}=fixture(),[one,two]=g.recoveredObjects.map(o=>o.uid);
 assert.ok(sim.moveContainerItem(two,'backpack',0));
 a.loadout.slots.primary.lootWeapon={guard:0,id:'sidearm'};
 assert.equal(containerMovePlan(sim.state,a,one,'backpack').reason,'equipped');
 assert.equal(containerMovePlan(sim.state,b,two,'backpack').reason,'not-owned');
 assert.ok(sim.transferLoot('weapons','sidearm',1,0));
 assert.equal(containerItems(sim.state,b)[0].container,null);
 assert.equal(containerSummary(sim.state,a).find(c=>c.id==='backpack').used,0);
});

test('equipped object is not in loose container contents but retains a return-space reservation',()=>{
 const {sim,a,g}=fixture(),[one,two]=g.recoveredObjects.map(o=>o.uid);
 assert.ok(sim.moveContainerItem(one,'vest',0));
 assert.ok(sim.useLootWeapon('sidearm',0));
 const equipped=containerItems(sim.state,a).find(o=>o.uid===one);
 assert.equal(equipped.equipped,true);assert.equal(equipped.container,null);assert.equal(equipped.reservedContainer,'vest');
 assert.ok(!looseContainerItems(sim.state,a).some(o=>o.uid===one));
 const vest=containerSummary(sim.state,a).find(c=>c.id==='vest');
 assert.equal(vest.used,0);assert.equal(vest.reserved,4);
 assert.equal(containerMovePlan(sim.state,a,two,'vest').reason,'capacity');
 for(let i=0;i<10&&sim.state.turn.stage==='action';i++)sim.tick(.1);
 a.ap=a.apMax;assert.ok(sim.restoreStowed('primary',0));
 assert.equal(containerSummary(sim.state,a).find(c=>c.id==='vest').used,4);
 assert.equal(containerSummary(sim.state,a).find(c=>c.id==='vest').reserved,0);
});

test('container labels respect individual marks while aggregate inventory uses least readable unit',()=>{
 const {sim,a,g}=fixture(),[one,two]=g.recoveredObjects;
 one.markingVisibility='brand';two.markingVisibility='none';
 const items=containerItems(sim.state,a);
 assert.equal(items.find(i=>i.uid===one.uid).label,'Beretta · Modelo desconocido · Sin analizar');
 assert.equal(items.find(i=>i.uid===two.uid).label,'Arma sin identificar');
 assert.equal(looseCarriedLoot(sim.state,a).find(o=>o.id==='sidearm').markingVisibility,'none');
 assert.ok(sim.moveContainerItem(two.uid,'backpack',0));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.equal(containerItems(fresh.state,fresh.state.agents[0]).find(i=>i.uid===two.uid).label,'Arma sin identificar');
 assert.equal(carriedLoad(a,carriedLoot(sim.state,a)).recovered,9);
});

test('live consumables occupy compartments, can be moved and survive reload and undo without changing quantity',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0];
 const get=()=>looseContainerItems(sim.state,a).filter(i=>i.group==='consumables');
 assert.equal(get().length,a.loadout.medkits+a.jammers+a.smokes+a.lures);
 assert.equal(get().find(i=>i.artId==='medkit').container,'pockets');
 assert.ok(get().every(i=>i.container!==null));
 const load=carriedLoad(a,carriedLoot(sim.state,a)),before=get().find(i=>i.artId==='medkit');
 assert.equal(sim.previewContainerMove(before.uid,null,0).ok,false);
 assert.ok(sim.moveContainerItem(before.uid,'backpack',0));
 assert.equal(get().find(i=>i.uid===before.uid).container,'backpack');
 assert.deepEqual(carriedLoad(a,carriedLoot(sim.state,a)),load);
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.equal(containerItems(fresh.state,fresh.state.agents[0]).find(i=>i.uid===before.uid).container,'backpack');
 assert.ok(sim.undo());assert.equal(get().find(i=>i.uid===before.uid).container,'pockets');
 a.hp=50;assert.ok(sim.useMedkit(0));
 assert.equal(get().filter(i=>i.artId==='medkit').length,a.loadout.medkits);
 assert.ok(!get().some(i=>i.uid===before.uid));
});
test('existing recovered equipment is never displaced by automatic consumable storage',()=>{
 const {sim,a,g}=fixture();
 g.recoveredObjects[0].container='vest';g.recoveredObjects[1].container='backpack';g.recoveredObjects[2].container='pockets';
 a.loadout.medkits=3;a.jammers=1;a.smokes=1;a.lures=2;
 const items=containerItems(sim.state,a);
 assert.equal(items.find(i=>i.uid===g.recoveredObjects[2].uid).container,'pockets');
 assert.equal(items.filter(i=>i.group==='consumables').length,7);
 assert.ok(items.filter(i=>i.group==='consumables').every(i=>i.container!==null));
 assert.ok(containerSummary(sim.state,a).every(z=>z.used+z.reserved<=z.capacity));
});

test('using a specific kit consumes its compartment, not the other kit; undo restores both',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0];
 a.loadout.medkits=2;a.hp=50;
 const kits=()=>containerItems(sim.state,a).filter(i=>i.artId==='medkit');
 const [first,second]=kits();
 assert.ok(sim.moveContainerItem(first.uid,'backpack',0));
 assert.ok(sim.moveContainerItem(second.uid,'vest',0));
 const before=JSON.stringify(sim.snapshot());
 assert.equal(sim.useMedkit(0,'consumable:medkit:99'),false);
 assert.equal(JSON.stringify(sim.snapshot()),before);
 assert.ok(sim.useMedkit(0,second.uid));
 assert.equal(a.loadout.medkits,1);
 assert.equal(kits()[0].container,'backpack');
 // Undo is intentionally unavailable while the heal action is resolving.
 assert.equal(sim.previewUndo().reason,'phase');
 for(let i=0;i<10&&sim.state.turn.stage==='action';i++)sim.tick(.1);
 assert.notEqual(sim.state.turn.stage,'action');
 assert.ok(sim.undo());
 assert.equal(a.loadout.medkits,2);
 assert.equal(kits().find(i=>i.uid===second.uid).container,'vest');
 assert.ok(sim.useMedkit(0,first.uid));
 assert.equal(kits()[0].container,'vest');
 assert.ok(!Object.hasOwn(a.consumableContainers,second.uid));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.equal(containerItems(fresh.state,fresh.state.agents[0]).find(i=>i.artId==='medkit').container,'vest');
});
test('generic healing uses accessible storage first and leaves other locations unchanged',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0];a.hp=50;a.loadout.medkits=2;
 assert.ok(sim.moveContainerItem('consumable:medkit:0','backpack',0));
 assert.ok(sim.useMedkit(0));
 assert.equal(containerItems(sim.state,a).find(i=>i.artId==='medkit').container,'backpack');
 a.loadout.medkits++;
 assert.equal(containerItems(sim.state,a).filter(i=>i.artId==='medkit').find(i=>i.uid==='consumable:medkit:1').container,'pockets');
});
