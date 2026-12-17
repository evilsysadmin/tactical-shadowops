import test from 'node:test';
import assert from 'node:assert/strict';
import {commitSettledCareer} from '../src/settledCareer.js';
import {readCareer} from '../src/career.js';
const state={mode:'turns',agents:[{name:'Vega',serviceId:'merc-marea',hp:100,record:{}},{name:'Echo',serviceId:'Echo',hp:100,record:{}}]};
const report={success:true,clean:false};
const setup=()=>{const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};return {storage,data};};
test('career requires a freshly accepted settlement for the same issued operation',()=>{
 const {storage,data}=setup();
 for(const settlement of [null,{accepted:false,record:{issued:1,settled:1}},{accepted:true,record:{issued:2,settled:2}},{accepted:true,record:{issued:1,settled:0}}]){
  assert.equal(commitSettledCareer(storage,state,report,'Helix',1,settlement).reason,'unsettled');
  assert.equal(data.size,0);
 }
 const result=commitSettledCareer(storage,state,report,'Helix',1,{accepted:true,record:{issued:1,settled:1}});
 assert.ok(result.accepted);
 assert.equal(readCareer(storage)['merc-marea'].missions,1);
 assert.equal(readCareer(storage).Vega,undefined);
 assert.equal(commitSettledCareer(storage,state,report,'Helix',1,{accepted:false,record:{issued:1,settled:1}}).accepted,false);
 assert.equal(readCareer(storage)['merc-marea'].missions,1);
});
test('failed career storage does not return imaginary gains',()=>{
 const {storage,data}=setup();
 const failed={...storage,setItem(){throw Error('quota');}};
 assert.deepEqual(commitSettledCareer(failed,state,report,'Helix',1,{accepted:true,record:{issued:1,settled:1}}),{accepted:false,reason:'storage'});
 assert.equal(data.size,0);
});
