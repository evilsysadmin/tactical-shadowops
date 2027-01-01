import test from 'node:test';
import assert from 'node:assert/strict';
import {MIN_FRAMES,assertStableCombatCamera,sampleCombatCamera} from '../scripts/combat-camera-probe.mjs';
// A page whose frames come at the given times, run in this process.
const page=(times,view=()=>({}))=>({evaluate:async(fn,arg)=>{
 const queue=[...times],now=performance.now(),dataset=i=>({cameraCenter:'100,80',cameraZoom:'1.5',combatCameraMoving:'false',combatShade:'true',...view(i)});let i=0;
 globalThis.document={querySelector:()=>({dataset:dataset(i)})};globalThis.requestAnimationFrame=f=>queueMicrotask(()=>{if(!queue.length)return;const t=queue.shift();f(now+t);i++;});
 try{return await fn(arg);}finally{delete globalThis.document;delete globalThis.requestAnimationFrame;}
}});
test('a slow frame does not cut the sample short, and a quick page still fills the time',async()=>{
 const slow=await sampleCombatCamera(page([10,700,1400,2100,2800]));assert.equal(slow.length,MIN_FRAMES);assertStableCombatCamera(slow,{focused:true});
 const quick=await sampleCombatCamera(page(Array.from({length:60},(_,i)=>i*16)));assert.ok(quick.length>20);
});
test('a frozen page and a drifting camera still fail',async()=>{
 const frozen=await sampleCombatCamera(page([10,10500]));assert.throws(()=>assertStableCombatCamera(frozen,{focused:true}),/multiple rendered frames/);
 const drift=await sampleCombatCamera(page([10,700,1400,2100],i=>({cameraCenter:100+i+',80'})));assert.throws(()=>assertStableCombatCamera(drift,{focused:true}),/drift/);
});
