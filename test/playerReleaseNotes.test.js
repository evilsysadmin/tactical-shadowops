import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readPlayerNotes,validatePlayerNotes,newPlayerNotes,NOTES_PATH} from '../src/playerReleaseNotes.js';
import {readPublishedReleaseDetails,createReleaseMonitor,RELEASE_FOCUS_COOLDOWN} from '../src/releaseNotice.js';
import {PLAYER_RELEASE_JOURNAL} from '../src/playerReleaseJournal.js';

const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
const entry={id:'fixture-new',kind:'fix',text:'El botón Cerrar vuelve a estar accesible.'};
const doc={schema:1,source_sha:b,entries:[entry]};
function fixture(value=doc){
 const bytes=Buffer.from(JSON.stringify(value));
 return {bytes,receipt:{source_sha:b,files:{[NOTES_PATH]:{bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}}}};
}
const response=bytes=>new Response(bytes,{headers:{'Content-Type':'application/json; charset=utf-8'}});
test('reviewed notes match exact manifest bytes and SHA, stable IDs filter already running changes',async()=>{
 const existing=PLAYER_RELEASE_JOURNAL[0],{bytes,receipt}=fixture({...doc,entries:[entry,existing]});
 const result=await readPlayerNotes(receipt,async(url,init)=>{
  assert.equal(url,'./release-notes.json');assert.equal(init.cache,'no-store');assert.equal(init.credentials,'same-origin');assert.equal(init.redirect,'error');
  return response(bytes);
 });
 assert.deepEqual(result,[entry,existing]);assert.deepEqual(newPlayerNotes(result,PLAYER_RELEASE_JOURNAL),[entry]);
});
test('schema and plain text bounds reject invalid entries and duplicated IDs',()=>{
 for(const bad of [{...doc,source_sha:c},{...doc,schema:true},{...doc,entries:[entry,entry]},
  {...doc,entries:[{...entry,text:'<script>'}]},{...doc,entries:[{...entry,text:'x'.repeat(161)}]},
  {...doc,entries:[{...entry,text:'https://example.invalid'}]},{...doc,entries:[{...entry,text:'bad\ntext'}]},
  {...doc,entries:[{...entry,id:'Bad ID'}]},{...doc,entries:[{...entry,kind:'other'}]},
  {...doc,entries:[{...entry,other:'value'}]}])assert.equal(validatePlayerNotes(bad,b),null);
 assert.deepEqual(validatePlayerNotes({...doc,entries:[]},b),[]);
});
test('missing, bad digest, wrong release SHA, unavailable, unsafe MIME and oversized notes never block update',async()=>{
 const {bytes,receipt}=fixture(),stale=fixture({...doc,source_sha:c});
 for(const [manifest,read] of [
  [{source_sha:b},async()=>{throw Error('must not fetch')}],
  [receipt,async()=>response(Buffer.concat([bytes,Buffer.from('x')]))],
  [receipt,async()=>response(Buffer.from(bytes.toString().replace('Cerrar','Cerrar!')))],
  [stale.receipt,async()=>response(stale.bytes)],
  [receipt,async()=>new Response('unavailable',{status:503})],
  [receipt,async()=>new Response(bytes,{headers:{'Content-Type':'text/html'}})],
  [receipt,async()=>{throw Error('timeout')}],
  [{source_sha:b,files:{[NOTES_PATH]:{...receipt.files[NOTES_PATH],bytes:4097}}},async()=>{throw Error('must not fetch')}],
 ])assert.deepEqual(await readPlayerNotes(manifest,read),[]);
 const result=await readPublishedReleaseDetails(async url=>url.endsWith('release.json')?Response.json(receipt):new Response('unavailable',{status:503}),a);
 assert.deepEqual(result,{sha:b,notes:[]});
});
test('monitor does not fetch notes on current release and dismiss/new-release behavior is unchanged',async()=>{
 const {receipt}=fixture();let calls=0;
 assert.deepEqual(await readPublishedReleaseDetails(async()=>{calls++;return Response.json(receipt);},b),{sha:b,notes:[]});
 assert.equal(calls,1);
 let time=0,result={sha:b,notes:[entry]};const updates=[];
 const monitor=createReleaseMonitor({running:a,now:()=>time,read:async()=>result,onUpdate:(sha,notes)=>updates.push({sha,notes})});
 await monitor.check();assert.deepEqual(updates.at(-1),result);
 monitor.dismiss();assert.equal(updates.at(-1).sha,null);
 time+=RELEASE_FOCUS_COOLDOWN;await monitor.check();assert.equal(updates.at(-1).sha,null);
 time+=RELEASE_FOCUS_COOLDOWN;result={sha:c,notes:[]};await monitor.check();assert.deepEqual(updates.at(-1),result);
});

test('a release without news for the player interrupts nobody; unreadable notes still announce it',async()=>{
 const {worthAnnouncing}=await import('../src/releaseNotice.js');const known=[{id:'old',kind:'fix',text:'Ya estaba.'}];
 assert.equal(worthAnnouncing(known,known),false);assert.equal(worthAnnouncing([{id:'fresh',kind:'new',text:'Nuevo.'},...known],known),true);assert.equal(worthAnnouncing([],known),true);
});
