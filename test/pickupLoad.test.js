import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSim,MAP} from '../src/sim.js';
import {pickupLoad} from '../src/carriedLoad.js';
import {carriedLoot} from '../src/carriedLoot.js';
test('pickup accepts exact capacity, refuses overflow, and supports empty pickups',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0];
 // Explicitly start without a jammer for the original exact-capacity case.
 a.jammers=0;
 const owned=[{group:'weapons',id:'sidearm',quantity:5}];
 assert.equal(pickupLoad(a,owned,[{group:'weapons',id:'sidearm',quantity:1}],true).ok,true);
 a.jammers=1;
 assert.equal(pickupLoad(a,owned,[{group:'weapons',id:'sidearm',quantity:1}],true).ok,false);
 a.jammers=0;
 assert.equal(pickupLoad(a,owned,[{group:'weapons',id:'sidearm',quantity:1}],true,true).ok,false);
 assert.equal(pickupLoad(a,owned,[{group:'weapons',id:'sidearm',quantity:2}],false).ok,false);
 assert.equal(pickupLoad(a,[{group:'weapons',id:'sidearm',quantity:100}],[],false).ok,true);
});
test('rejected pickup leaves body, inventory and action points unchanged',()=>{
 const sim=makeSim(MAP,{mode:'turns'}),a=sim.state.agents[0],g=sim.state.guards[0],other=sim.state.guards[1];
 Object.assign(other,{hp:0,searched:true,salvageRecovered:true,recoveredBy:a.serviceId??a.name,recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:8}]});
 Object.assign(g,{hp:0,x:a.x+.2,y:a.y,mode:'down'});
 const before=JSON.stringify(g),ap=a.ap,load=JSON.stringify(carriedLoot(sim.state,a));
 assert.equal(sim.previewSearch(0).reason,'capacity');
 assert.equal(sim.searchBody(0),false);
 assert.equal(JSON.stringify(g),before);assert.equal(a.ap,ap);assert.equal(JSON.stringify(carriedLoot(sim.state,a)),load);
});
