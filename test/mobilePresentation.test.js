import test from 'node:test';
import assert from 'node:assert/strict';
import {fullscreenAvailable,toggleFullscreen,requestLandscape,releaseLandscape,PHONE_QUERY} from '../src/mobilePresentation.js';

function fakeDocument(){
 const doc={fullscreenEnabled:true,fullscreenElement:null,documentElement:{}};
 doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement;};
 doc.exitFullscreen=async()=>{doc.fullscreenElement=null;};
 return doc;
}

test('fullscreen is explicitly toggled and does not change orientation or navigation',async()=>{
 const doc=fakeDocument();
 assert.equal(fullscreenAvailable(doc),true);
 assert.equal(await toggleFullscreen(doc),'entered');
 assert.equal(doc.fullscreenElement,doc.documentElement);
 assert.equal(await toggleFullscreen(doc),'exited');
 assert.equal(doc.fullscreenElement,null);
});
test('unsupported and denied fullscreen leave the mission untouched',async()=>{
 const doc=fakeDocument();
 doc.fullscreenEnabled=false;
 assert.equal(await toggleFullscreen(doc),'unsupported');
 doc.fullscreenEnabled=true;
 doc.documentElement.requestFullscreen=async()=>{throw new Error('denied');};
 assert.equal(await toggleFullscreen(doc),'denied');
 assert.equal(doc.fullscreenElement,null);
 assert.equal(fullscreenAvailable({documentElement:{}}),false);
});
test('presentation requires a coarse pointer and a phone-sized viewport',()=>{
 assert.equal(PHONE_QUERY,'(pointer:coarse) and (max-width:1100px)');
});

test('landscape is explicit, enters fullscreen before locking and can be released',async()=>{
 const doc=fakeDocument(),calls=[];
 const orientation={lock:async mode=>{assert.equal(doc.fullscreenElement,doc.documentElement);calls.push(mode);},unlock:()=>calls.push('unlock')};
 assert.equal(await requestLandscape(doc,orientation),'locked');
 releaseLandscape(orientation);
 assert.deepEqual(calls,['landscape','unlock']);
});
test('unsupported or refused orientation returns manual fallback',async()=>{
 const doc=fakeDocument();
 assert.equal(await requestLandscape(doc,{}),'manual');
 assert.equal(doc.fullscreenElement,null);
 assert.equal(await requestLandscape(doc,{lock:async()=>{throw Error('denied');}}),'manual');
 assert.equal(doc.fullscreenElement,null,'failed lock rolls back only the fullscreen it entered');
 doc.fullscreenEnabled=false;
 assert.equal(await requestLandscape(doc,{lock:async()=>assert.fail('must not lock without fullscreen')}),'manual');
});

test('refused rotation preserves fullscreen that was already active',async()=>{
 const doc=fakeDocument();
 await doc.documentElement.requestFullscreen();
 doc.exitFullscreen=async()=>assert.fail('never exit fullscreen the player already entered');
 assert.equal(await requestLandscape(doc,{lock:async()=>{throw Error('denied');}}),'manual');
 assert.equal(doc.fullscreenElement,doc.documentElement);
});

test('leaving the field while fullscreen opens cancels before any orientation lock',async()=>{
 const doc=fakeDocument();
 let active=true;
 doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement;active=false;};
 const orientation={lock:async()=>assert.fail('never lock orientation after leaving the field')};
 assert.equal(await requestLandscape(doc,orientation,{active:()=>active}),'cancelled');
 assert.equal(doc.fullscreenElement,null);
});

test('a late orientation lock is released without exiting pre-existing fullscreen',async()=>{
 const doc=fakeDocument(),calls=[];
 await doc.documentElement.requestFullscreen();
 let active=true,finish;
 const orientation={lock:mode=>new Promise(resolve=>{calls.push(mode);finish=resolve;}),unlock:()=>calls.push('unlock')};
 const result=requestLandscape(doc,orientation,{active:()=>active});
 active=false;finish();
 assert.equal(await result,'cancelled');
 assert.deepEqual(calls,['landscape','unlock']);
 assert.equal(doc.fullscreenElement,doc.documentElement);
});
