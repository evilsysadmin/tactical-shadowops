import test from 'node:test';
import assert from 'node:assert/strict';
import {shotSamples,makeShotAudio} from '../src/combatAudio.js';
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
