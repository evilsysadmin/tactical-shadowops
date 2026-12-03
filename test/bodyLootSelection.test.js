import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {carriedLoot} from '../src/carriedLoot.js';
import {collectedSalvage,collectedWeaponConditions} from '../src/missionSalvage.js';
test('two operatives can divide one source without duplication or condition loss',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),[a,b]=sim.state.agents,g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:2}],weaponConditions:{sidearm:[22,79]},rounds:0,keycards:0,medkits:0}});
 const p=sim.previewSearch(0),ids=p.choices.map(o=>o.uid);
 assert.equal(p.choices[0].condition,undefined);
 assert.ok(sim.searchBody(0,{guard:0,ids:[ids[1]]}));
 assert.equal(carriedLoot(sim.state,a)[0].quantity,1);
 assert.deepEqual(collectedWeaponConditions(sim.state),[{model:'sidearm',condition:79}]);
 Object.assign(b,{x:a.x,y:a.y});
 assert.ok(sim.searchBody(1,{guard:0,ids:[ids[0]]}));
 assert.equal(carriedLoot(sim.state,b)[0].quantity,1);
 assert.equal(collectedSalvage(sim.state)[0].quantity,2);
 assert.equal(sim.state.bodiesSearched,1);
 assert.equal(sim.searchBody(1,{guard:0,ids:[ids[0]]}),false);
});
test('partial source remains stable through reload and rejected stale requests',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'accessories',id:'optic',quantity:2}],rounds:0,keycards:0,medkits:0}});
 const ids=sim.previewSearch(0).choices.map(o=>o.uid);
 assert.equal(sim.searchBody(0,{guard:9,ids:[ids[0]]}),false);
 assert.ok(sim.searchBody(0,{guard:0,ids:[ids[0]]}));
 const fresh=makeSim(MAP,{mode:'turns'});assert.ok(fresh.restore(sim.snapshot()));
 assert.deepEqual(fresh.previewSearch(0).choices.map(o=>o.uid),[ids[1]]);
 assert.ok(fresh.searchBody(0,{guard:0,ids:[ids[1]]}));
 assert.equal(collectedSalvage(fresh.state)[0].quantity,2);
});

test('rejected selective request preserves the source and does not spend action points',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'accessories',id:'optic',quantity:2}],rounds:0,keycards:0,medkits:0}});
 const ids=sim.previewSearch(0).choices.map(o=>o.uid),before=JSON.stringify(g),ap=a.ap;
 assert.equal(sim.searchBody(0,{guard:0,ids:[ids[0],ids[0]]}),false);
 assert.equal(JSON.stringify(g),before);assert.equal(a.ap,ap);
 assert.equal(sim.searchBody(0,{guard:0,ids:[]}),false);
 assert.equal(JSON.stringify(g),before);assert.equal(a.ap,ap);
});

test('selection exposes readable weapon markings and accessory art but withholds technical identification',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0];
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down',inventory:{equipment:[{group:'weapons',id:'sidearm',quantity:1},{group:'accessories',id:'optic',quantity:1}],weaponConditions:{sidearm:[42]},rounds:0,keycards:0,medkits:0}});
 const [unknown,accessory]=sim.previewSearch(0).choices;
 assert.equal(unknown.name,'Beretta 92 · Sin analizar');assert.equal(unknown.artId,null);
 assert.equal(unknown.condition,undefined);assert.equal(unknown.id,undefined);
 assert.equal(accessory.artId,'optic');assert.equal(accessory.group,'accessories');
});
