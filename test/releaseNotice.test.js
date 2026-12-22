import test from 'node:test';
import assert from 'node:assert/strict';
import {validReleaseSha,readPublishedRelease,createReleaseMonitor,RELEASE_FOCUS_COOLDOWN,RELEASE_CHECK_INTERVAL} from '../src/releaseNotice.js';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
test('release receipt is fetched without cache, with same-origin credentials',async()=>{
 assert.equal(await readPublishedRelease(async(url,init)=>{
  assert.equal(url,'./release.json');assert.equal(init.cache,'no-store');assert.equal(init.credentials,'same-origin');assert.equal(init.redirect,'error');
  return {ok:true,json:async()=>({source_sha:b,artifact_digest:'ignored'})};
 }),b);
 for(const request of [async()=>({ok:false}),async()=>({ok:true,json:async()=>({source_sha:'bad'})}),async()=>{throw Error('offline');},async()=>({ok:true,json:async()=>{throw Error('HTML');}})])assert.equal(await readPublishedRelease(request),null);
 assert.equal(validReleaseSha('a'.repeat(39)),false);
});
test('only different published SHAs notify; defer persists until next release',async()=>{
 let time=0,sha=a;const observed=[];
 const m=createReleaseMonitor({running:a,read:async()=>sha,now:()=>time,onUpdate:v=>observed.push(v)});
 await m.check();assert.equal(observed.at(-1),null);
 sha=b;time+=RELEASE_FOCUS_COOLDOWN;await m.check();assert.equal(observed.at(-1),b);
 m.dismiss();assert.equal(observed.at(-1),null);
 time+=RELEASE_FOCUS_COOLDOWN;await m.check();assert.equal(observed.at(-1),null);
 sha=c;time+=RELEASE_FOCUS_COOLDOWN;await m.check();assert.equal(observed.at(-1),c);
 sha=a;time+=RELEASE_FOCUS_COOLDOWN;await m.check();assert.equal(observed.at(-1),null);
});
test('hidden, overlapping, stopped and unversioned checks do not request',async()=>{
 let time=0,visible=false,calls=0,resolve,updates=0;
 const m=createReleaseMonitor({running:a,visible:()=>visible,now:()=>time,read:()=>{calls++;return new Promise(r=>resolve=r);},onUpdate:()=>updates++});
 await m.check();assert.equal(calls,0);visible=true;
 const pending=m.check();time+=RELEASE_FOCUS_COOLDOWN;await m.check();assert.equal(calls,1);
 m.stop();resolve(b);await pending;assert.equal(updates,0);await m.check();assert.equal(calls,1);
 const dev=createReleaseMonitor({running:undefined,read:async()=>{calls++;return b;}});
 await dev.check();assert.equal(calls,1);
});

test('authenticated heartbeat retries unavailable receipts without polling successful ones every heartbeat',async()=>{
 let time=0,calls=0,sha=null;const observed=[];
 const m=createReleaseMonitor({running:a,now:()=>time,read:async()=>{calls++;return sha;},onUpdate:v=>observed.push(v)});
 await m.check();assert.equal(calls,1);assert.deepEqual(observed,[]);
 time+=30000;sha=b;await m.check({periodic:true});assert.equal(calls,2);assert.equal(observed.at(-1),b);
 time+=30000;await m.check({periodic:true});assert.equal(calls,2);
 time+=30000;sha=c;await m.check();assert.equal(calls,3);assert.equal(observed.at(-1),c);
 time+=RELEASE_CHECK_INTERVAL;await m.check({periodic:true});assert.equal(calls,4);
});
test('the notice lives in the topmost modal dialog, else in the page',async()=>{
 const {noticeHost}=await import('../src/releaseNotice.js');
 const dialog=(id,modal)=>({id,matches:q=>q===':modal'&&modal});
 const doc=list=>({body:{id:'body'},querySelectorAll:()=>list});
 assert.equal(noticeHost(doc([])).id,'body');
 assert.equal(noticeHost(doc([dialog('menu',true),dialog('loot',true)])).id,'loot');
 assert.equal(noticeHost(doc([dialog('menu',true),dialog('panel',false)])).id,'menu','a non-modal dialog leaves the page usable');
});
