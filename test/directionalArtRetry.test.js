import test from 'node:test';
import assert from 'node:assert/strict';
import {createDirectionalArtLoader,ART_RETRY_DELAYS} from '../src/directionalArtLoading.js';
function setup(outcomes){
 const asked=[],waits=[],loaded=new Set();
 class Img{set src(url){asked.push(url);const ok=outcomes.shift()??false;this.naturalWidth=ok==='broken'?3:512;this.naturalHeight=256;queueMicrotask(()=>ok?this.onload?.():this.onerror?.());}}
 const scene={textures:{addImage:()=>({add:()=>true}),remove(){}},game:{canvas:null}};
 createDirectionalArtLoader(scene,{targets:[{key:'thug',url:'/thug.webp'}],loaded,prefix:'premium-idle-',framesFor:w=>w===512?[{name:'e',x:0,y:0,w:1,h:1}]:null,keysForSquad:()=>['thug'],ImageClass:Img,later:(run,ms)=>waits.push({run,ms})});
 return {asked,waits,loaded};
}
const settle=()=>new Promise(r=>setImmediate(r));
test('art refused while the session renews arrives on a later try',async()=>{
 const {asked,waits,loaded}=setup([false,false,true]);
 await settle();assert.equal(loaded.has('thug'),false);assert.equal(waits[0].ms,ART_RETRY_DELAYS[0]);
 waits[0].run();await settle();waits[1].run();await settle();
 assert.equal(asked.length,3);assert.ok(loaded.has('thug'));assert.equal(waits.length,2);
});
test('it gives up in the end, and never repeats a picture that came broken',async()=>{
 const lost=setup([]);for(let i=0;i<20;i++){await settle();lost.waits[i]?.run();}
 assert.equal(lost.asked.length,ART_RETRY_DELAYS.length+1);
 const broken=setup(['broken']);await settle();assert.equal(broken.waits.length,0);
});
