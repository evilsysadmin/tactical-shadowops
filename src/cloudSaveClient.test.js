import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloudSaveClient} from './cloudSaveClient.js';
const subject='12345678-1234-4234-8234-123456789abc';
const snapshot={version:1,slots:{}};
const validateSnapshot=s=>s?.version===1&&s.slots!==null&&typeof s.slots==='object';
const reply=(value,status=200,account=subject)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json','X-Tactical-Save-Subject':account}});
const client=request=>createCloudSaveClient({subject,validateSnapshot,request});
test('load requires exact account receipt and valid bounded envelope',async()=>{
 assert.deepEqual(await client(async()=>reply({status:'empty',revision:0})).load(),{status:'empty',revision:0});
 assert.deepEqual(await client(async()=>reply({status:'available',revision:3,snapshot})).load(),{status:'available',revision:3,snapshot});
 for(const response of [reply({status:'empty',revision:0},200,''),reply({status:'available',revision:3,snapshot:{version:2}}),reply({status:'empty',revision:5}),reply({status:'empty',revision:0,extra:'x'.repeat(512*1024)})]){
  assert.equal((await client(async()=>response).load()).status,'invalid_response');
 }
});
test('save acknowledges only next revision and uses same-origin request',async()=>{
 let calls=0;
 const c=client(async(path,options)=>{
  calls++;assert.equal(path,'/api/tactical/save');assert.equal(options.method,'PUT');
  assert.equal(options.credentials,'same-origin');assert.equal(options.redirect,'error');
  assert.equal(options.headers['X-Tactical-Expected-Subject'],subject);
  assert.deepEqual(JSON.parse(options.body),{revision:3,snapshot});
  return reply({status:'saved',revision:4});
 });
 assert.deepEqual(await c.save(3,snapshot),{status:'saved',revision:4});
 assert.equal((await c.save(-1,snapshot)).status,'invalid_snapshot');
 assert.equal(calls,1);
 assert.equal((await client(async()=>reply({status:'saved',revision:8})).save(3,snapshot)).status,'invalid_response');
});
test('conflicts, outages and unavailable session are not retried or acknowledged',async()=>{
 for(const [code,status] of [[401,'session_unavailable'],[409,'conflict'],[422,'protected_save'],[503,'unavailable'],[404,'not_enabled']]){
  let count=0;const c=client(async()=>{count++;return reply({},code);});
  assert.equal((await c.save(1,snapshot)).status,status);assert.equal(count,1);
 }
 assert.equal((await client(async()=>{throw Error('offline');}).load()).status,'unavailable');
});
