import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {missionReport} from '../src/report.js';
import {readEconomy,beginEconomyRun,settleEconomyRun} from '../src/economy.js';
import {initializeWeaponInstances,reconcileWeaponInstances,applySalvageConditions,wearWeaponInstance} from '../src/weaponInstances.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
test('condition belongs to the actual spawned enemy item and stays hidden in search preview',()=>{
 const g=makeSim(MAP,{mode:'turns'}),a=g.state.agents[0],enemy=g.state.guards[0];
 Object.assign(enemy,{x:a.x+.2,y:a.y,hp:0,mode:'down'});
 const model=enemy.inventory.equipment[0].id,condition=enemy.inventory.weaponConditions[model][0];
 assert.equal(g.previewSearch(0).salvage[0].condition,undefined);
 assert.ok(g.searchBody(0));
 const restored=makeSim(MAP,{mode:'turns'});assert.ok(restored.restore(g.snapshot()));
 restored.state.phase='won';
 const report=missionReport(restored.state);
 assert.deepEqual(report.salvageConditions,[{model,condition,salvageFinder:{id:a.serviceId??a.name,name:a.name}}]);
 const s=storage(),run=beginEconomyRun(s),before=readEconomy(s).weaponInstances;
 assert.equal(settleEconomyRun(s,run,report).accepted,true);
 const after=readEconomy(s).weaponInstances;
 assert.equal(after.items.find(i=>i.model===model).condition,condition);
 assert.equal(after.items.find(i=>i.model===model).salvageRun,run);
 assert.deepEqual(after.items.find(i=>i.model===model).salvageFinder,{id:a.serviceId??a.name,name:a.name});
 assert.deepEqual(after.items.filter(i=>i.serial<before.nextSerial),before.items);
 assert.equal(settleEconomyRun(s,run,report).accepted,false);
});
test('new salvage preserves old condition and rejects extra or invalid condition records',()=>{
 const before=initializeWeaponInstances({demo:1}).ledger,counts={demo:3};
 const after=reconcileWeaponInstances({demo:1},counts,before).ledger;
 const result=applySalvageConditions(counts,before,after,[{model:'demo',condition:0},{model:'demo',condition:87}]);
 assert.deepEqual(result.ledger.items.map(i=>i.condition),[100,0,87]);
 assert.deepEqual(applySalvageConditions(counts,before,after,[]).ledger.items.map(i=>i.condition),[100,60,60]);
 assert.equal(applySalvageConditions(counts,before,after,[{model:'demo',condition:101}]).ok,false);
 assert.equal(applySalvageConditions(counts,before,after,Array(3).fill({model:'demo',condition:10})).ok,false);
});

test('salvage provenance belongs only to newly settled serials and survives wear',()=>{
 const before=initializeWeaponInstances({demo:1}).ledger,counts={demo:2};
 const after=reconcileWeaponInstances({demo:1},counts,before).ledger;
 const result=applySalvageConditions(counts,before,after,[],7);
 assert.equal(result.ok,true);
 assert.equal(result.ledger.items[0].salvageRun,undefined);
 assert.equal(result.ledger.items[1].salvageRun,7);
 assert.equal(initializeWeaponInstances(counts,result.ledger).ok,true);
 assert.equal(applySalvageConditions(counts,before,after,[],0).ok,false);
 assert.equal(initializeWeaponInstances(counts,{...result.ledger,items:[result.ledger.items[0],{...result.ledger.items[1],salvageRun:-1}]}).ok,false);
 const reduced=reconcileWeaponInstances(counts,{demo:1},result.ledger,[2]);
 assert.equal(reduced.ledger.items[0].salvageRun,7);
 const worn=wearWeaponInstance(counts,result.ledger,2,60,10);
 assert.equal(worn.ledger.items[1].salvageRun,7);
});

test('same-model recovered objects retain individual finder, even with missing condition',()=>{
 const s=storage(),run=beginEconomyRun(s),sim=makeSim(MAP,{mode:'turns'}),[a,b]=sim.state.agents,g=sim.state.guards[0];
 const finder=a.serviceId??a.name,other=b.serviceId??b.name;
 Object.assign(g,{hp:0,searched:true,salvageRecovered:true,recoveredObjects:[{uid:'one',owner:other,group:'weapons',id:'sidearm'},{uid:'two',owner:other,finder,group:'weapons',id:'sidearm',condition:79}]});
 sim.state.phase='won';
 const report=missionReport(sim.state),result=settleEconomyRun(s,run,report);
 assert.equal(result.accepted,true);
 const weapons=readEconomy(s).weaponInstances.items.filter(i=>i.model==='sidearm');
 assert.equal(weapons.length,2);
 assert.equal(weapons[0].condition,60);assert.equal(weapons[0].salvageFinder,undefined);
 assert.equal(weapons[1].condition,79);assert.deepEqual(weapons[1].salvageFinder,{id:finder,name:a.name});
});
