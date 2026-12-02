import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryTransferPlan,inventoryTransferPreview} from '../src/inventoryTransfer.js';
const source=[{id:'one',label:'Objeto A',load:4,condition:31},{id:'two',label:'Objeto A',load:4,condition:78},{id:'three',label:'Objeto B',load:1}];
test('selection transfers exact identities and conserves remaining stock and hidden condition',()=>{
 const original=JSON.stringify(source),p=inventoryTransferPlan(source,['two'],4);
 assert.equal(p.ok,true);assert.equal(p.freeLoad,0);
 assert.deepEqual(p.taken,[source[1]]);assert.deepEqual(p.remaining,[source[0],source[2]]);
 assert.equal(JSON.stringify(source),original);
 const q=inventoryTransferPlan(p.remaining,['one','three'],5);
 assert.equal(q.ok,true);assert.deepEqual(q.remaining,[]);assert.deepEqual(q.taken,[source[0],source[2]]);
 assert.equal(inventoryTransferPlan(p.remaining,['two'],10).reason,'invalid-selection');
});
test('invalid, duplicate or oversized choices never mutate source',()=>{
 const original=JSON.stringify(source);
 for(const [ids,capacity,reason] of [[['one','two'],7,'capacity'],[['one','one'],9,'invalid-selection'],[['missing'],10,'invalid-selection'],[[],10,'empty'],[['one'],-1,'invalid']]){
  assert.equal(inventoryTransferPlan(source,ids,capacity).reason,reason);
  assert.equal(JSON.stringify(source),original);
 }
 assert.equal(inventoryTransferPlan([...source,source[0]],['one'],10).ok,false);
});
test('public preview keeps hidden condition out of visible selection',()=>{
 assert.deepEqual(inventoryTransferPreview(source),source.map(({id,label,load})=>({id,label,load})));
});
