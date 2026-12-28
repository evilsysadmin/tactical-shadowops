import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMusicAudio} from '../src/musicAudio.js';
import {makeFieldAudio} from '../src/fieldAudio.js';
// Whatever starts must also be told when to stop: nothing hums in the background.
test('the music holds no note and the field has no background bed',()=>{
 const started=[],param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
 const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),Q:param(),delayTime:param(),pan:param(),detune:param()});
 const context={currentTime:0,destination:{},createGain:node,createBiquadFilter:node,createDelay:node,createStereoPanner:node,createOscillator(){const o={...node(),start(at){this.from=at;started.push(this);},stop(at){this.to=at;}};return o;}};
 const music=makeMusicAudio();for(;context.currentTime<60;context.currentTime+=.1)music.update(context,true,1,1);
 assert.ok(started.length>5);for(const note of started)assert.ok(note.to-note.from<=1,'a note rings on');
 const sounding=t=>started.some(n=>n.from<=t&&n.to>t);let quiet=0;for(let t=0;t<60;t+=.1)if(!sounding(t))quiet++;assert.ok(quiet>300);
 assert.equal(makeFieldAudio().ambience,undefined);
});
