import test from 'node:test';
import assert from 'node:assert/strict';
import {fullscreenAvailable,toggleFullscreen,requestLandscape,releaseLandscape,PHONE_QUERY,mountMobilePresentation} from '../src/mobilePresentation.js';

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

test('mobile notices clear when leaving the field without hiding fullscreen errors in landscape',async()=>{
 const node=()=>({children:[],events:{},append(...children){this.children.push(...children);},
  addEventListener(type,fn){this.events[type]=fn;},setAttribute(){}});
 const doc=fakeDocument(),brand=node(),phone=node(),portrait=node();
 phone.matches=true;portrait.matches=false;
 doc.body={dataset:{deployment:'deployed'}};
 doc.querySelector=()=>brand;doc.createElement=node;doc.addEventListener=()=>{};
 doc.documentElement.requestFullscreen=async()=>{throw Error('denied');};
 let refreshDeployment;
 const win={matchMedia:q=>q===PHONE_QUERY?phone:portrait,MutationObserver:class{
  constructor(fn){refreshDeployment=fn;} observe(){}
 }};
 mountMobilePresentation(doc,win);
 const [,fullscreen,status]=brand.children[0].children;
 await fullscreen.events.click();
 assert.equal(status.hidden,false);
 portrait.events.change();
 assert.equal(status.hidden,false,'landscape refresh preserves the fullscreen error');
 portrait.matches=true;
 doc.body.dataset.deployment='selection';refreshDeployment();
 doc.body.dataset.deployment='deployed';refreshDeployment();
 assert.equal(status.hidden,true,'a new deployment does not inherit the old error');
});
