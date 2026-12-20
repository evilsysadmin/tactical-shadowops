import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFieldAtmosphere,FIELD_ATMOSPHERE} from '../src/fieldAtmosphere.js';

function fakeCamera(){
 const calls=[];
 const grade={contrast:(v,m)=>calls.push(['contrast',v,m]),saturate:(v,m)=>calls.push(['saturate',v,m]),brightness:(v,m)=>calls.push(['brightness',v,m])};
 return {calls,camera:{postFX:{addColorMatrix:()=>(calls.push(['matrix']),grade),addVignette:(...a)=>calls.push(['vignette',...a]),clear:()=>calls.push(['clear'])}}};
}
test('a WebGL camera gets a colour grade and a vignette',()=>{
 const {calls,camera}=fakeCamera();
 assert.equal(applyFieldAtmosphere(camera),'postfx');
 assert.deepEqual(calls.map(c=>c[0]),['matrix','contrast','saturate','brightness','vignette']);
 const v=FIELD_ATMOSPHERE.vignette;
 assert.deepEqual(calls.at(-1),['vignette',v.x,v.y,v.radius,v.strength]);
});
test('the canvas renderer and failing FX keep the plain field',()=>{
 assert.equal(applyFieldAtmosphere(null),'off');
 assert.equal(applyFieldAtmosphere({}),'off');
 const {calls,camera}=fakeCamera();camera.postFX.addVignette=()=>{throw new Error('no shader');};
 assert.equal(applyFieldAtmosphere(camera),'off');
 assert.equal(calls.at(-1)[0],'clear');
});
