import test from 'node:test';
import assert from 'node:assert/strict';
import {scopedStorage} from './accountStorage.js';
import {resetLocalProgress} from './localProgressReset.js';
import {createSessionClient,ISSUER} from './stagingSession.js';
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
function fixture(){const rows=new Map();return {get length(){return rows.size;},key:i=>[...rows.keys()][i]??null,getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,String(v)),removeItem:k=>rows.delete(k)};}
test('same browser account namespaces isolate career, economy, score and reset',()=>{
 const raw=fixture(),key='tactical-shadowops:career:v1',score='tactical-shadowops.black-envelope.best.v1';
 raw.setItem(key,'legacy');raw.setItem('foreign','untouched');
 const one=scopedStorage(raw,a),two=scopedStorage(raw,b);
 assert.equal(one.getItem(key),null);one.setItem(key,'one');two.setItem(key,'two');one.setItem(score,100);two.setItem(score,200);
 assert.equal(one.length,2);assert.equal(two.length,2);
 assert.equal(resetLocalProgress(one).ok,true);assert.equal(one.length,0);assert.equal(two.getItem(key),'two');assert.equal(two.getItem(score),'200');assert.equal(raw.getItem(key),'legacy');assert.equal(raw.getItem('foreign'),'untouched');
 assert.throws(()=>one.getItem('foreign'));assert.throws(()=>scopedStorage(raw,'invalid'));
});
test('session exchanges an ephemeral audience token, never a caller subject',async()=>{
 const calls=[];const now=()=>1000;
 const client=createSessionClient({now,request:async(url,init)=>{calls.push({url,init});if(url===ISSUER+'/api/identity/token')return Response.json({token:'synthetic'});return Response.json({identity:'tactical',subject:a,expires_at:1100});}});
 assert.deepEqual(await client.renew(),{subject:a,expiresAt:1100});
 assert.equal(calls[0].init.credentials,'include');assert.equal(calls[1].init.credentials,'same-origin');assert.deepEqual(JSON.parse(calls[1].init.body),{token:'synthetic'});
});
test('invalid audience or subject fails closed; stale lease grants no access',async()=>{
 for(const data of [{identity:'football',subject:a,expires_at:1100},{identity:'tactical',subject:'bad',expires_at:1100}]){
  const client=createSessionClient({now:()=>1000,request:async()=>Response.json(data)});
  await assert.rejects(client.read());
 }
 const stale=createSessionClient({now:()=>1000,request:async()=>Response.json({identity:'tactical',subject:a,expires_at:999})});
 assert.equal(await stale.read(),null);
 const guest=createSessionClient({request:async()=>new Response('',{status:401})});assert.equal(await guest.read(),null);
});

test('only an explicit authenticated capability enables cloud save',async()=>{
 for(const value of [true,false,'true',undefined]){
  const client=createSessionClient({now:()=>1000,request:async()=>Response.json({identity:'tactical',subject:a,expires_at:1100,cloud_save:value})});
  assert.equal((await client.read()).cloudSave,value===true?true:undefined);
 }
});
