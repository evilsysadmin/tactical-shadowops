import test from 'node:test';
import assert from 'node:assert/strict';
import {healthHandler} from './health.js';
async function request(handler,url,method='GET'){
 const headers={};let body;
 const res={setHeader:(k,v)=>{headers[k]=v;},end:s=>{body=JSON.parse(s);}};
 await handler({url,method},res);
 return {status:res.statusCode,body,headers};
}
test('liveness does not depend on database availability',async()=>{
 const handler=healthHandler(()=>{throw Error('offline');});
 const r=await request(handler,'/api/health');
 assert.equal(r.status,200);assert.equal(r.body.status,'ok');assert.equal(r.headers['Cache-Control'],'no-store');
});
test('readiness requires a successful Mongo ping without exposing internal errors',async()=>{
 const bad=await request(healthHandler(async()=>{throw Error('private connection string');}),'/api/ready');
 assert.deepEqual(bad.body,{status:'unavailable'});assert.equal(bad.status,503);
 const good=await request(healthHandler(async()=>({ok:1})),'/api/ready');assert.equal(good.status,200);
});
test('no unauthenticated persistence endpoints exist',async()=>{
 const handler=healthHandler(async()=>({ok:1}));
 assert.equal((await request(handler,'/api/progress')).status,404);
 assert.equal((await request(handler,'/api/ready','POST')).status,405);
});
