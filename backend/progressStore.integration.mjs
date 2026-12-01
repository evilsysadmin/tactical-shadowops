import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {MongoClient} from 'mongodb';
import {createProgressStore,MAX_PROGRESS_BYTES,ProgressIntegrityError} from './progressStore.js';
const {MONGO_USER,MONGO_PASSWORD,MONGO_HOST='mongo',MONGO_DATABASE='tactical_shadowops'}=process.env;
assert.ok(MONGO_USER&&MONGO_PASSWORD);
const uri='mongodb://'+encodeURIComponent(MONGO_USER)+':'+encodeURIComponent(MONGO_PASSWORD)+'@'+MONGO_HOST+':27017/?authSource=admin';
const client=new MongoClient(uri,{serverSelectionTimeoutMS:3000,timeoutMS:5000});
const name='progress_ci_'+randomUUID().replaceAll('-','');
try{
 const db=client.db(MONGO_DATABASE),collection=await db.createCollection(name);
 try{
  const store=createProgressStore(collection),id='test:vega',other='test:echo';
  assert.equal(await store.read(id),null);
  const creations=await Promise.all([store.write(id,0,{career:{xp:1}}),store.write(id,0,{career:{xp:2}})]);
  assert.equal(creations.filter(r=>r.accepted).length,1);
  assert.equal(creations.find(r=>!r.accepted).reason,'conflict');
  assert.equal((await store.read(id)).revision,1);
  const writes=await Promise.all([store.write(id,1,{career:{xp:3}}),store.write(id,1,{career:{xp:4}})]);
  assert.equal(writes.filter(r=>r.accepted).length,1);
  const winner=writes.find(r=>r.accepted).record;
  assert.equal(winner.revision,2);assert.equal(winner.schemaVersion,1);
  assert.deepEqual(await createProgressStore(collection).read(id),winner);
  assert.deepEqual(await store.write(id,1,{career:{xp:0}}),{accepted:false,reason:'conflict'});
  assert.equal(await store.read(other),null);
  assert.ok((await store.write(other,0,{career:{xp:9}})).accepted);
  assert.deepEqual(await store.read(id),winner);
  await assert.rejects(store.write(id,2,{unknown:{}}),TypeError);
  await assert.rejects(store.write(id,2,{economy:{balance:NaN}}),TypeError);
  await assert.rejects(store.write(id,2,{career:JSON.parse('{"__proto__":{"bad":1}}')}),TypeError);
  await assert.rejects(store.write(id,2,{mission:{data:'x'.repeat(MAX_PROGRESS_BYTES)}}),RangeError);
  await assert.rejects(store.read('../unknown'),TypeError);
  await assert.rejects(store.write(id,-1,{}),RangeError);
  assert.deepEqual(await store.read(id),winner);
  // Invalid records must never be treated as missing progress or returned to a client.
  for(const [suffix,patch] of [
   ['future',{schemaVersion:2}],
   ['revision',{revision:0}],
   ['timestamp',{updatedAt:'not-a-date'}],
   ['payload',{progress:{unrecognized:{}}}]
  ]){
   const corruptId='test:'+suffix;
   await collection.insertOne({_id:corruptId,...winner,...patch});
   await assert.rejects(store.read(corruptId),error=>error instanceof ProgressIntegrityError&&error.code==='PROGRESS_INTEGRITY'&&error.message==='Invalid stored progress');
   assert.deepEqual(await store.write(corruptId,0,{}),{accepted:false,reason:'conflict'});
  }
  assert.deepEqual(await store.write('test:future',winner.revision,{}),{accepted:false,reason:'conflict'});
  assert.deepEqual(await store.read(id),winner);
  console.log('Progress store: creation, revision conflicts, isolation, validation, integrity and readback passed');
 }finally{await collection.drop();}
}finally{await client.close();}
