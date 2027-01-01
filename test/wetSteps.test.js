import test from 'node:test';
import assert from 'node:assert/strict';
import {groundOf,groundSamples,wetSteps} from '../src/wetSteps.js';
import {cueSamples} from '../src/fieldAudio.js';
test('short, clean, silent at both ends, and different on snow and water',()=>{
 for(const g of ['snow','wet'])for(let v=0;v<5;v++){const s=groundSamples(22050,g,v);assert.ok(s.length<22050*.2);assert.ok(s.every(x=>Number.isFinite(x)&&Math.abs(x)<=.81));assert.ok(Math.abs(s[0])<.01&&Math.abs(s.at(-1))<.01);}
 assert.notDeepEqual(groundSamples(8000,'snow'),groundSamples(8000,'wet'));assert.deepEqual(cueSamples(8000,{kind:'ground-snow',variant:2}),groundSamples(8000,'snow',2));
});
test('only steps, only outside, only when the ground is wet or white',()=>{
 const cues=[{kind:'step-agent',x:1,y:1,volume:.4,variant:1},{kind:'step-guard',x:9,y:1,volume:.2},{kind:'door',x:null,y:null,volume:.4}],open=c=>c.x<5;
 assert.equal(groundOf('fog'),null);assert.equal(wetSteps(cues,'cloud',open),cues);const out=wetSteps(cues,'storm',open);assert.equal(out.length,4);assert.equal(out[1].kind,'ground-wet');assert.ok(out[1].volume<cues[0].volume);
});
