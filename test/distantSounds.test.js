import test from 'node:test';
import assert from 'node:assert/strict';
import {CHANCE,DISTANT_KINDS,EVERY,LOUD,distantAt,distantSamples,makeDistantAudio,soundsAround} from '../src/distantSounds.js';
const nights=(scenario,dogs)=>[...Array(400).keys()].map(n=>distantAt(n*EVERY+1,scenario,dogs));
test('now and then, never on top of each other, and always the same night',()=>{
 const all=nights('warehouse-v1'),some=all.filter(Boolean);assert.ok(Math.abs(some.length/400-CHANCE)<.08,String(some.length));assert.deepEqual(all,nights('warehouse-v1'));assert.equal(new Set(some.map(s=>s.kind)).size,4);
 for(let i=1;i<some.length;i++)assert.ok(some[i].at-some[i-1].at>=20);for(const s of some)assert.ok(s.at>=s.n*EVERY+8&&s.at+6<(s.n+1)*EVERY&&Math.abs(s.side)<=.8);
});
test('each place has its own, and no stray dog where there are real ones',()=>{
 assert.deepEqual(soundsAround('smugglers-cove-v1'),['rigging']);assert.ok(soundsAround('rail-yard-v1').includes('train'));assert.deepEqual(soundsAround('warehouse-expanded-v1'),soundsAround('garage-v1'));
 assert.ok(nights('docks-v1',true).every(s=>s?.kind!=='dog'));assert.ok(nights('desert-town-v1',true).every(s=>s===null));
});
test('short, soft at both ends and never a held note',()=>{
 const rate=12000;for(const kind of DISTANT_KINDS)for(let v=0;v<5;v++){
  const s=distantSamples(rate,kind,v),top=s.reduce((m,x)=>Math.max(m,Math.abs(x)),0);assert.ok(s.every(Number.isFinite)&&top>.5&&top<=1.0001,kind);assert.ok(s.length/rate<5.5);assert.ok(Math.abs(s[0])<.01&&Math.abs(s.at(-1))<.01);
  // Half a second that looks like itself one cycle later would be a hum.
  const w=rate/2;for(let a=0;a+w*1.1<s.length;a+=w/2){let e=0;for(let i=0;i<w;i++)e+=s[a+i]**2;if(e/w<.01)continue;
   const quiet=[0,1,2,3,4].map(q=>{let p=0;for(let i=0;i<w/5;i++)p+=s[a+q*w/5+i]**2;return p;});const steady=Math.min(...quiet)/Math.max(...quiet)>.3;if(!steady)continue;
   for(let lag=Math.floor(rate/1500);lag<rate/50;lag++){let c=0,f=0;for(let i=0;i<w;i++){c+=s[a+i]*s[a+i+lag*3];f+=s[a+i+lag*3]**2;}assert.ok(c/Math.sqrt(e*f)<.8,kind+' '+v+' hums at '+(rate/lag|0));}}
 }
 assert.throws(()=>distantSamples(rate,'whale'));
});
test('heard only in calm, once, and never saved for later',()=>{
 const made=[],node=()=>({connect(){},disconnect(){},start(){made.push(1);},gain:{value:1},pan:{value:0}}),context={state:'running',sampleRate:8000,destination:{},createBuffer:()=>({copyToChannel(){}}),createBufferSource:node,createGain:node,createStereoPanner:node};
 const s=nights('docks-v1').filter(Boolean)[2],o={now:s.at+.1,scenario:'docks-v1'};let a=makeDistantAudio();
 assert.equal(a.update(context,{...o,now:s.at-.1}),null);assert.equal(a.update(context,o),s.kind);assert.equal(a.update(context,o),null);assert.equal(made.length,1);
 a=makeDistantAudio();assert.equal(a.update(context,{...o,calm:false}),null);assert.equal(a.update(context,o),null,'the moment has gone');a=makeDistantAudio();assert.equal(a.update(context,{...o,now:s.at+3}),null);assert.equal(makeDistantAudio().update(null,o),null);assert.ok(LOUD<.15);
});
