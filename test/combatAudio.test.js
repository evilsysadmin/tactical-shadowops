import test from 'node:test';
import assert from 'node:assert/strict';
import {shotSamples,impactSamples,makeShotAudio} from '../src/combatAudio.js';
test('original shot sound is short, bounded, deterministic and fades out',()=>{
 const a=shotSamples(48000),b=shotSamples(48000,'hostile');
 assert.equal(a.length,11520);assert.equal(a[0],0);assert.ok(Math.abs(a.at(-1))===0);
 assert.ok(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));assert.deepEqual(a,shotSamples(48000));assert.notDeepEqual(a,b);
 assert.ok(a.slice(0,2000).some(v=>Math.abs(v)>.1));assert.ok(a.slice(-100).every(v=>Math.abs(v)<.01));
});
test('committed shots play once, muted shots are not replayed, reset accepts new mission IDs',()=>{
 let played=0,created=0;
 const context={sampleRate:8000,state:'running',currentTime:0,destination:{},createBuffer(){created++;return {copyToChannel(){}}},createGain(){return {gain:{},connect(){},disconnect(){}}},createBufferSource(){return {connect(){},disconnect(){},start(){played++;}}}};
 const audio=makeShotAudio(),one={id:1},two={id:2},three={id:3,hostile:true};
 audio.consume([one,two],context);audio.consume([one,two],context);assert.equal(played,2);assert.equal(created,1);
 audio.consume([three],context,false);audio.consume([three],context);assert.equal(played,2);
 audio.reset();audio.consume([one,three],context);assert.equal(played,4);assert.equal(created,2);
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
