import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyLootVisual,drawBodyLootVisual} from '../src/bodyLootVisual.js';
const body={hp:0,x:3,y:4};
test('unsearched status does not reveal contents, searched status tracks remaining equipment and consumables',()=>{
 const empty={...body,searched:true,remainingLoot:[],inventory:{rounds:0,keycards:0,medkits:0}};
 assert.deepEqual(bodyLootVisual(body,true),bodyLootVisual({...body,inventory:{rounds:20}},true));
 assert.equal(bodyLootVisual(body,true).state,'unsearched');
 assert.equal(bodyLootVisual(empty,true).state,'empty');
 for(const item of [{remainingLoot:[{}]},{inventory:{rounds:1}},{inventory:{keycards:1}},{inventory:{medkits:1}}]){
  assert.equal(bodyLootVisual({...empty,...item},true).state,'remaining');
 }
});
test('hidden, living, stashed or dragged bodies never draw a loot tab',()=>{
 let calls=0;const g=new Proxy({},{get:()=>()=>calls++});
 for(const [guard,observed] of [[body,false],[{...body,hp:1},true],[{...body,stashed:true},true],[{...body,draggedBy:0},true]]){
  assert.equal(drawBodyLootVisual(g,guard,observed,48),false);
 }
 assert.equal(calls,0);
 const before=JSON.stringify(body);assert.equal(drawBodyLootVisual(g,body,true,48),true);assert.ok(calls>0);assert.equal(JSON.stringify(body),before);
});
