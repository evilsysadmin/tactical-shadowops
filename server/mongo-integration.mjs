// Disposable runner-only integration. Fixed loopback endpoint, synthetic
// account IDs and synthetic proof; no deployed service or external database.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {MongoClient} from 'mongodb';
import {sanitizeCampaign} from '../src/campaign.js';
import {initialRoster} from '../src/operativeRoster.js';
import {handleSaveRequest} from './save-api.mjs';
import {sealSaveBackup,openSaveBackup} from './save-backup.mjs';

const uri='mongodb://127.0.0.1:27029/?replicaSet=tactical-ci&directConnection=true';
const proof='tsc1_'+'t'.repeat(43),port=19280,sha='c'.repeat(40);
const base='http://127.0.0.1:'+port;
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const snapshot={version:1,slots:{campaign:{version:1,stages:sanitizeCampaign([{attempts:1,completed:true,score:80}])},roster:initialRoster(),career:{version:1,operatives:{Vega:{xp:10}}}}};
function request(subject,method='GET',payload,credential=proof){
 return fetch(base+'/api/save',{method,headers:{authorization:'Bearer '+credential,'x-tactical-subject':subject,'content-type':'application/json'},...(payload===undefined?{}:{body:JSON.stringify(payload)})});
}
test('real Mongo: authenticated save, revision contention, restart and per-account persistence',{timeout:60000},async t=>{
 const client=new MongoClient(uri);
 await client.connect();
 let destination;
 t.after(async()=>{try{if(destination)await destination.drop();}finally{await client.close();}});
 const collection=client.db('shadowops_tactical_staging').collection('saves');
 let child;
 async function stop(){
  if(!child)return;
  const active=child;child=null;
  if(active.exitCode!==null||active.signalCode!==null)return;
  const exited=once(active,'exit');
  active.kill('SIGTERM');
  await Promise.race([exited,delay(3000,undefined,{ref:false})]);
  if(active.exitCode===null&&active.signalCode===null)active.kill('SIGKILL');
 }
 t.after(stop);
 async function start(){
  child=spawn(process.execPath,['server/index.mjs'],{env:{...process.env,TACTICAL_MONGODB_URI:uri,TACTICAL_SAVE_SERVICE_CREDENTIAL:proof,TACTICAL_SAVE_PORT:String(port),TACTICAL_BUILD_SHA:sha},stdio:'inherit'});
  for(let i=0;i<80;i++){
   if(child.exitCode!==null)throw Error('Save listener exited');
   try{if((await fetch(base+'/readyz')).status===200)return;}catch{}
   await delay(150);
  }
  throw Error('Save listener did not become ready');
 }
 await start();
 assert.deepEqual(await (await fetch(base+'/api/ready')).json(),{ok:true});
 assert.deepEqual(await (await fetch(base+'/api/release')).json(),{service:'tactical-api',environment:'staging',source_sha:sha});
 assert.equal((await request(a,'GET',undefined,'bad')).status,401);
 assert.deepEqual(await (await request(a)).json(),{status:'empty',revision:0});
 assert.deepEqual(await (await request(a,'PUT',{revision:0,snapshot})).json(),{status:'saved',revision:1});
 assert.deepEqual(await (await request(b)).json(),{status:'empty',revision:0});
 const updates=await Promise.all([request(a,'PUT',{revision:1,snapshot}),request(a,'PUT',{revision:1,snapshot})]);
 assert.deepEqual(updates.map(r=>r.status).sort(),[200,409]);
 assert.equal((await collection.findOne({_id:a})).revision,2);
 assert.equal(await collection.countDocuments(),1);
 await stop();await start();
 assert.deepEqual(await (await request(a)).json(),{status:'available',revision:2,snapshot});
 assert.deepEqual(await (await request(b)).json(),{status:'empty',revision:0});
 // Rehearse a point-in-time read and an authenticated archive restore against
 // a fresh collection on this disposable loopback replica set only.
 const otherSnapshot={version:1,slots:{career:{version:1,operatives:{Vega:{xp:99}}}}};
 assert.deepEqual(await (await request(b,'PUT',{revision:0,snapshot:otherSnapshot})).json(),{status:'saved',revision:1});
 const hello=await client.db('admin').command({hello:1});
 assert.equal(hello.setName,'tactical-ci');
 const session=client.startSession();
 let captured;
 try{
  await session.withTransaction(async()=>{
   captured=await collection.find({}, {session}).sort({_id:1}).toArray();
  },{readConcern:{level:'snapshot'},writeConcern:{w:'majority'}});
 }finally{await session.endSession();}
 assert.equal(captured.length,2);
 const key=randomBytes(32);
 const archive=sealSaveBackup(captured,key);
 assert.throws(()=>openSaveBackup(archive,randomBytes(32)),/backup rejected/);
 const restored=openSaveBackup(archive,key).records;
 key.fill(0);
 assert.deepEqual(restored,captured);
 // Never overwrite or drop the source, even in this rehearsal: the restored
 // data is inserted only into a just-created disposable collection.
 destination=await client.db('shadowops_tactical_staging').createCollection('restore_ci_'+randomUUID().replaceAll('-',''));
 const insert=await destination.insertMany(restored,{ordered:true,writeConcern:{w:'majority'}});
 assert.equal(insert.insertedCount,2);
 assert.deepEqual(await destination.find({}).sort({_id:1}).toArray(),captured);
 const onRestore=(subject,method='GET',payload,credential=proof)=>handleSaveRequest(
  new Request('https://internal/api/save',{method,headers:{authorization:'Bearer '+credential,
   'x-tactical-subject':subject,'content-type':'application/json'},...(payload===undefined?{}:{body:JSON.stringify(payload)})}),
  {collection:destination,serviceCredential:credential});
 assert.deepEqual(await (await onRestore(a)).json(),{status:'available',revision:2,snapshot});
 assert.deepEqual(await (await onRestore(b)).json(),{status:'available',revision:1,snapshot:otherSnapshot});
 assert.equal((await onRestore(a,'GET',undefined,'bad')).status,401);
 assert.equal((await onRestore(a,'PUT',{revision:1,snapshot})).status,409);
 assert.deepEqual(await (await onRestore(a,'PUT',{revision:2,snapshot})).json(),{status:'saved',revision:3});
 assert.equal((await collection.findOne({_id:a})).revision,2);
 assert.deepEqual(await collection.find({}).sort({_id:1}).toArray(),captured);
 console.log('TACTICAL_SAVE_RESTORE_REHEARSAL_OK synthetic_accounts=2 source_unchanged=true revision_preserved=true isolated_collection=true');
 await collection.updateOne({_id:a},{$set:{snapshot_json:'{"version":2,"slots":{}}'}});
 assert.equal((await request(a,'PUT',{revision:2,snapshot})).status,409);
 assert.equal((await collection.findOne({_id:a})).revision,2);
});
