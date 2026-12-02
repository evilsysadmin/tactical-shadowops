import test from 'node:test';
import assert from 'node:assert/strict';
import {handleSaveRequest,LIMIT} from './save-api.mjs';
import {initialRoster} from '../src/operativeRoster.js';
const secret='tsc1_'+'a'.repeat(43);
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const snapshot={version:1,slots:{roster:initialRoster(),career:{version:1,operatives:{Vega:{xp:10}}}}};
function fixture(){
 const rows=new Map();
 const collection={
  async findOne({_id}){return rows.get(_id)||null;},
  async insertOne(row){if(rows.has(row._id))throw Object.assign(new Error(),{code:11000});rows.set(row._id,row);},
  async updateOne({_id,revision},{$set,$inc}){const row=rows.get(_id);if(!row||row.revision!==revision)return {matchedCount:0};rows.set(_id,{...row,...$set,revision:row.revision+$inc.revision});return {matchedCount:1};}
 };
 const call=(method='GET',subject=a,data,proof=secret,path='/api/save')=>handleSaveRequest(new Request('https://internal'+path,{method,headers:{authorization:'Bearer '+proof,'x-tactical-subject':subject,'content-type':'application/json'},...(data===undefined?{}:{body:JSON.stringify(data)})}),{collection,serviceCredential:secret});
 return {rows,collection,call};
}
test('private proof and verified UUID are mandatory; query/subject injection denied',async()=>{
 const {call,rows}=fixture();
 assert.equal((await call('PUT',a,{revision:0,snapshot},'bad')).status,401);
 assert.equal((await call('GET','not-a-uuid')).status,401);
 assert.equal((await call('GET',a,undefined,secret,'/api/save?subject='+b)).status,404);
 assert.equal((await call('PUT',a,{revision:0,snapshot,subject:b})).status,400);
 assert.equal(rows.size,0);
});
test('account isolation and atomic revision conflict',async()=>{
 const {call}=fixture();
 assert.deepEqual(await (await call()).json(),{status:'empty',revision:0});
 assert.deepEqual(await (await call('PUT',a,{revision:0,snapshot})).json(),{status:'saved',revision:1});
 assert.deepEqual(await (await call('GET',b)).json(),{status:'empty',revision:0});
 assert.equal((await call('PUT',a,{revision:0,snapshot})).status,409);
 const updates=await Promise.all([call('PUT',a,{revision:1,snapshot}),call('PUT',a,{revision:1,snapshot})]);
 assert.deepEqual(updates.map(r=>r.status).sort(),[200,409]);
 assert.deepEqual(await (await call()).json(),{status:'available',revision:2,snapshot});
});
test('future/corrupt stored state cannot be silently overwritten',async()=>{
 const {call,rows}=fixture();
 for(const snapshot_json of ['broken',JSON.stringify({version:2,slots:{}})]){
  rows.set(a,{_id:a,revision:7,snapshot_json});
  assert.equal((await call()).status,422);
  assert.equal((await call('PUT',a,{revision:7,snapshot})).status,409);
  assert.equal(rows.get(a).snapshot_json,snapshot_json);
 }
});
test('only known versioned slots, valid roster and bounded requests',async()=>{
 const {call}=fixture();
 for(const s of [{version:2,slots:{}},{version:1,slots:{foreign:{version:1}}},{version:1,slots:{roster:{version:1}}},{version:1,slots:{career:{version:2,operatives:{}}}}]){
  assert.equal((await call('PUT',a,{revision:0,snapshot:s})).status,422);
 }
 assert.equal((await call('PUT',a,{revision:0,snapshot:{version:1,slots:{career:{version:1,operatives:{huge:'x'.repeat(LIMIT)}}}}})).status,413);
});
test('storage failure fails closed without leaking exception',async()=>{
 const {call,collection}=fixture();
 collection.findOne=async()=>{throw Error('private connection string');};
 const response=await call();
 assert.equal(response.status,503);
 assert.deepEqual(await response.json(),{error:'storage_unavailable'});
});
