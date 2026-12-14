import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionClient,sessionErrorCode,transientSessionError,sessionRetryDelay,retryInitialSession} from './src/stagingSession.js';

const response=status=>({status,ok:status>=200&&status<300,json:async()=>({token:'test-token'})});
const clientFor=status=>createSessionClient({request:async()=>response(status)});
const lease={confirmed:true,expiresAt:120,now:100,failures:1};

test('deploy and throttling responses are retryable, explicit denials are not',async()=>{
 for(const status of [408,429,500,502,503,504]){
  await assert.rejects(clientFor(status).read(),transientSessionError);
  await assert.rejects(clientFor(status).renew(),transientSessionError);
 }
 for(const status of [400,403,404]){
  await assert.rejects(clientFor(status).read(),error=>!transientSessionError(error));
 }
 assert.equal(await clientFor(401).read(),null);
 await assert.rejects(clientFor(401).renew(),error=>!transientSessionError(error));
});
test('exchange failures preserve their HTTP classification',async()=>{
 for(const status of [401,403,503]){
  let count=0;
  const client=createSessionClient({request:async()=>response(++count===1?200:status)});
  await assert.rejects(client.renew(),error=>transientSessionError(error)===(status===503));
 }
});
test('network and timeout exceptions are transient, malformed responses are not',async()=>{
 for(const error of [new TypeError('fetch failed'),Object.assign(new Error('timeout'),{name:'TimeoutError'})]){
  const client=createSessionClient({request:async()=>{throw error;}});
  await assert.rejects(client.read(),transientSessionError);
 }
 await assert.rejects(clientFor(200).read(),error=>!transientSessionError(error));
});
test('retries are bounded by the confirmed lease and never follow a missing session',async()=>{
 let error;
 try{await clientFor(503).read();}catch(e){error=e;}
 assert.equal(sessionRetryDelay(error,lease),1000);
 assert.equal(sessionRetryDelay(error,{...lease,failures:2}),2000);
 assert.equal(sessionRetryDelay(error,{...lease,failures:20}),8000);
 assert.equal(sessionRetryDelay(error,{...lease,now:119,failures:20}),1000);
 assert.equal(sessionRetryDelay(error,{...lease,now:120}),null);
 assert.equal(sessionRetryDelay(error,{...lease,confirmed:false}),null);
 assert.equal(sessionRetryDelay(Error('denied'),lease),null);
});
test('initial boot recovers without reload but does not retry explicit denial',async()=>{
 let calls=0;const delays=[];
 const result=await retryInitialSession(async()=>{
  if(++calls<3)return clientFor(503).read();
  return 'verified';
 },{sleep:async ms=>delays.push(ms)});
 assert.equal(result,'verified');
 assert.deepEqual(delays,[1000,2000]);
 await assert.rejects(retryInitialSession(()=>clientFor(403).read(),{sleep:async()=>assert.fail('must not retry denial')}));
 calls=0;
 await assert.rejects(retryInitialSession(()=>{calls++;return clientFor(503).read();},{sleep:async()=>{}}),transientSessionError);
 assert.equal(calls,3);
});

test('diagnostic codes distinguish central denial, exchange failure and transient network loss without response data',async()=>{
 const denied=createSessionClient({request:async()=>response(401)});
 await assert.rejects(denied.renew(),error=>sessionErrorCode(error)==='central-http-401'&&!transientSessionError(error));
 let calls=0;
 const exchange=createSessionClient({request:async()=>response(++calls===1?200:401)});
 await assert.rejects(exchange.renew(),error=>sessionErrorCode(error)==='exchange-http-401'&&!transientSessionError(error));
 await assert.rejects(clientFor(503).read(),error=>sessionErrorCode(error)==='read-http-503'&&transientSessionError(error));
 await assert.rejects(createSessionClient({request:async()=>{throw new TypeError('secret test value');}}).read(),error=>sessionErrorCode(error)==='read-transport');
 await assert.rejects(clientFor(200).read(),error=>sessionErrorCode(error)==='read-invalid-receipt');
 assert.equal(sessionErrorCode(Error('private content')),'session-unclassified');
});

test('session read rejects invalid leases and reports expired leases as absent',async()=>{
 const base={identity:'tactical',subject:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',expires_at:120};
 const read=json=>createSessionClient({now:()=>100,request:async()=>({...response(200),json})}).read();
 assert.deepEqual(await read(async()=>base),{subject:base.subject,expiresAt:base.expires_at});
 const diagnostics=[];
 const expired=createSessionClient({now:()=>100,onExpiredRead:error=>diagnostics.push(sessionErrorCode(error)),request:async()=>({...response(200),json:async()=>({...base,expires_at:100})})});
 assert.equal(await expired.read(),null);
 assert.deepEqual(diagnostics,['read-receipt-expired']);
 for(const [json,code] of [
  [async()=>{throw new SyntaxError('private response body');},'read-receipt-not-json'],
  [async()=>({...base,expires_at:'120'}),'read-invalid-receipt'],
  [async()=>({...base,expires_at:226}),'read-receipt-lifetime'],
 ]){
  await assert.rejects(read(json),error=>sessionErrorCode(error)===code&&!transientSessionError(error)&&!error.message.includes('private response body'));
 }
});
