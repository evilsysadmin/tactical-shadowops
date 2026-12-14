import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionClient,retryUnauthorizedRenewal,sessionErrorCode,transientSessionError} from '../src/stagingSession.js';

const subject='b7f9f23e-7cc8-4ed1-8c98-37822c73b6c1';
const reply=(status,body={})=>({status,ok:status>=200&&status<300,json:async()=>body});
const receipt=()=>reply(200,{identity:'tactical',subject,expires_at:1120});
function fixture(responses){
 const calls=[];
 const client=createSessionClient({now:()=>1000,request:async(url,init)=>{
  calls.push({url,body:init.body});
  assert.ok(responses.length,'Unexpected request');
  const response=responses.shift();
  if(response instanceof Error)throw response;
  return response;
 }});
 return {client,calls};
}
for(const stage of ['central','exchange']){
 test('isolated '+stage+' 401 renews from scratch after locking',async()=>{
  const responses=stage==='central'?[reply(401)]:[reply(200,{token:'rejected'}),reply(401)];
  responses.push(reply(200,{token:'fresh'}),receipt());
  const {client,calls}=fixture(responses);
  const events=[];
  const result=await retryUnauthorizedRenewal(client.renew,{
   onUnauthorized:error=>{events.push(sessionErrorCode(error));},
   sleep:async ms=>{assert.equal(ms,1000);events.push('locked');}
  });
  assert.equal(result.subject,subject);
  assert.deepEqual(events,[stage+'-http-401','locked']);
  assert.equal(calls.filter(c=>c.url.includes('/api/identity/token')).length,2);
  assert.equal(JSON.parse(calls.at(-1).body).token,'fresh');
 });
}
test('persistent 401 never grants a session or retries indefinitely',async()=>{
 const {client,calls}=fixture([reply(401),reply(401)]);
 await assert.rejects(retryUnauthorizedRenewal(client.renew,{sleep:async()=>{}}),e=>sessionErrorCode(e)==='central-http-401'&&!transientSessionError(e));
 assert.equal(calls.length,2);
});
test('403 and malformed receipts are not retried',async()=>{
 for(const [response,code] of [[reply(403),'central-http-403'],[reply(200,{}),'central-invalid-receipt']]){
  const {client,calls}=fixture([response]);
  await assert.rejects(retryUnauthorizedRenewal(client.renew,{sleep:async()=>assert.fail('retry')}),e=>sessionErrorCode(e)===code);
  assert.equal(calls.length,1);
 }
});
test('401 followed by outage remains a transient failure, never a successful renewal',async()=>{
 const {client,calls}=fixture([reply(401),reply(503)]);
 await assert.rejects(retryUnauthorizedRenewal(client.renew,{sleep:async()=>{}}),e=>sessionErrorCode(e)==='central-http-503'&&transientSessionError(e));
 assert.equal(calls.length,2);
});
test('transport errors remain transient without additional unauthorized retry',async()=>{
 const {client,calls}=fixture([new TypeError('network')]);
 await assert.rejects(retryUnauthorizedRenewal(client.renew,{sleep:async()=>assert.fail('retry')}),e=>sessionErrorCode(e)==='central-transport'&&transientSessionError(e));
 assert.equal(calls.length,1);
});
test('failed lock cancels retry',async()=>{
 const {client,calls}=fixture([reply(401)]);
 await assert.rejects(retryUnauthorizedRenewal(client.renew,{onUnauthorized:()=>false,sleep:async()=>assert.fail('retry')}),e=>sessionErrorCode(e)==='central-http-401');
 assert.equal(calls.length,1);
});

test('expired read receipt requests a new lease without authorizing the old one',async()=>{
 const diagnostics=[];
 const calls=[];
 const responses=[reply(200,{identity:'tactical',subject,expires_at:1000}),reply(200,{token:'fresh'}),receipt()];
 const client=createSessionClient({now:()=>1000,onExpiredRead:error=>diagnostics.push(sessionErrorCode(error)),request:async(url,init)=>{calls.push({url,method:init.method});return responses.shift();}});
 assert.equal(await client.read(),null);
 assert.deepEqual(diagnostics,['read-receipt-expired']);
 assert.equal((await client.renew()).expiresAt,1120);
 assert.equal(calls.length,3);
});
test('expired renewal and malformed read receipts still fail closed',async()=>{
 const {client}=fixture([reply(200,{token:'fresh'}),reply(200,{identity:'tactical',subject,expires_at:999}),reply(200,{identity:'wrong',subject,expires_at:999}),reply(200,{identity:'tactical',subject,expires_at:1126})]);
 await assert.rejects(client.renew(),e=>sessionErrorCode(e)==='exchange-invalid-receipt');
 await assert.rejects(client.read(),e=>sessionErrorCode(e)==='read-invalid-receipt');
 await assert.rejects(client.read(),e=>sessionErrorCode(e)==='read-receipt-lifetime');
});
