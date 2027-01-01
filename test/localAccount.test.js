import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {LOCAL_SUBJECT,localAccount} from '../scripts/local-account.mjs';
import {createSessionClient} from '../src/stagingSession.js';
import {createCloudSaveClient} from '../src/cloudSaveClient.js';
import {validSaveSnapshot} from '../src/saveSnapshot.js';
// Just enough of a collection to hold one save.
const memory=()=>{const docs=new Map();return {findOne:async({_id})=>docs.get(_id)??null,insertOne:async d=>{if(docs.has(d._id))throw Object.assign(Error('dup'),{code:11000});docs.set(d._id,d);},updateOne:async({_id,revision},{$set})=>{const d=docs.get(_id);if(d?.revision!==revision)return {matchedCount:0};docs.set(_id,{...d,...$set,revision:revision+1});return {matchedCount:1};}};};
test('the local account speaks to the game as the real one does',async()=>{
 const handle=localAccount(memory()),server=createServer((req,res)=>void handle(req,res,()=>{res.writeHead(404);res.end();}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,request=(url,init)=>fetch(new URL(url,base),init);
 try{
  const session=await createSessionClient({request}).read();assert.equal(session.subject,LOCAL_SUBJECT);assert.equal(session.cloudSave,true);
  const saves=createCloudSaveClient({subject:LOCAL_SUBJECT,validateSnapshot:validSaveSnapshot,request});
  assert.equal((await saves.load()).status,'empty');
  const snapshot={version:1,slots:{career:{version:1,operatives:{}}}};assert.ok(validSaveSnapshot(snapshot));
  assert.deepEqual(await saves.save(0,snapshot),{status:'saved',revision:1});assert.deepEqual(await saves.save(1,snapshot),{status:'saved',revision:2});assert.equal((await saves.save(1,snapshot)).status,'conflict');
  const back=await saves.load();assert.equal(back.revision,2);assert.deepEqual(back.snapshot,snapshot);assert.equal((await request('/otra')).status,404);
 }finally{server.close();}
});
