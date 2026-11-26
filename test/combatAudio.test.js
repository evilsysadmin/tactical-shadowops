import test from 'node:test';
import assert from 'node:assert/strict';
import {shotSamples,impactSamples,ricochetSamples,makeShotAudio,shotKind,SHOT_SPACING} from '../src/combatAudio.js';
test('layered shot sounds are bounded, deterministic, varied and weapon-specific',()=>{
 const a=shotSamples(48000),smg=shotSamples(48000,'player-smg'),b=shotSamples(48000,'hostile');
 for(const x of [a,smg,b]){assert.ok(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));assert.equal(x[0],0);assert.equal(Math.abs(x.at(-1)),0);assert.ok(x.slice(0,1500).some(v=>Math.abs(v)>.3));}
 assert.deepEqual(a,shotSamples(48000));assert.notDeepEqual(a,shotSamples(48000,'player',1));
 assert.ok(smg.length<a.length);assert.ok(b.length>a.length);
 // Room tail keeps ringing well after the transient, then fades out.
 const rms=(x,from,to)=>Math.sqrt(x.slice(from,to).reduce((s,v)=>s+v*v,0)/(to-from));
 assert.ok(rms(a,0,2400)>rms(a,9600,14400));assert.ok(rms(a,9600,14400)>1e-4);
 assert.ok(ricochetSamples(48000).every(v=>Math.abs(v)<=1));
 assert.equal(shotKind({hostile:true}),'hostile');assert.equal(shotKind({weaponCategory:'smgs'}),'player-smg');assert.equal(shotKind({weaponCategory:'pistols'}),'player');
});
test('committed shots play once, muted shots are not replayed, reset accepts new mission IDs',()=>{
 let played=0,created=0;
 const context={sampleRate:8000,state:'running',currentTime:0,destination:{},createBuffer(){created++;return {copyToChannel(){}}},createGain(){return {gain:{},connect(){},disconnect(){}}},createBufferSource(){return {connect(){},disconnect(){},start(){played++;}}}};
 const audio=makeShotAudio(),one={id:1},two={id:2},three={id:3,hostile:true};
 audio.consume([one,two],context);audio.consume([one,two],context);assert.equal(played,2);assert.equal(created,2);
 audio.consume([three],context,false);audio.consume([three],context);assert.equal(played,2);
 audio.reset();audio.consume([one,three],context);assert.equal(played,4);assert.equal(created,3);
});

test('surface and actor impacts are distinct bounded original sounds',()=>{
 const a=impactSamples(48000,'surface'),b=impactSamples(48000,'actor');
 assert.equal(a.length,7200);assert.equal(b.length,4800);
 assert.notDeepEqual(a.slice(0,4000),b.slice(0,4000));
 for(const samples of [a,b]){assert.ok(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));assert.equal(Math.abs(samples[0]),0);assert.equal(Math.abs(samples.at(-1)),0);}
});
test('play only real impacts after projectile flight, once per committed shot',()=>{
 const times=[],context={sampleRate:8000,state:'running',currentTime:2,destination:{},createBuffer(){return {copyToChannel(){}}},createGain(){return {gain:{},connect(){},disconnect(){}}},createBufferSource(){return {connect(){},disconnect(){},start(t){times.push(t);}}}};
 const audio=makeShotAudio(),shots=[{id:1,impact:'surface'},{id:2,impact:'actor',actualDamage:25},{id:3,impact:'none'},{id:4,impact:'actor',actualDamage:0}];
 audio.consume(shots,context);assert.equal(times.length,6);
 assert.ok(Math.abs(times[1]-times[0]-.085)<1e-9);assert.ok(Math.abs(times[3]-times[2]-.085)<1e-9);
 audio.consume(shots,context);assert.equal(times.length,6);
 audio.consume([{id:5,impact:'surface'}],context,false);audio.consume([{id:5,impact:'surface'}],context);assert.equal(times.length,6);
});
test('bursts follow the weapon cycle rate and shots pan by shooter position',()=>{
 const times=[],pans=[],context={sampleRate:8000,state:'running',currentTime:0,destination:{},createBuffer(){return {copyToChannel(){}}},createGain(){return {gain:{},connect(){},disconnect(){}}},createStereoPanner(){const p={pan:{},connect(){},disconnect(){}};pans.push(p);return p;},createBufferSource(){return {playbackRate:{value:1},connect(){},disconnect(){},start(t){times.push(t);}}}};
 const audio=makeShotAudio(),burst=[1,2,3].map(id=>({id,weaponCategory:'smgs',impact:'none',from:{x:2,y:1}}));
 audio.consume(burst,context,true,s=>s.from.x/10-1);
 assert.ok(Math.abs(times[1]-times[0]-SHOT_SPACING.smg)<1e-9);assert.ok(Math.abs(times[2]-times[1]-SHOT_SPACING.smg)<1e-9);
 assert.equal(pans.length,3);assert.ok(Math.abs(pans[0].pan.value+.8)<1e-9);
});
