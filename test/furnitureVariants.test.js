import test from 'node:test';
import assert from 'node:assert/strict';
import {furnitureVariant,registerFurnitureArt} from '../src/furnitureVariants.js';
import {FURNITURE_ART_FRAMES} from '../src/furnitureArtFrames.js';
import {levelById} from '../src/levels.js';

test('scenario furniture selects appropriate artwork without changing the authored prop',()=>{
 const desk={x:2,y:3,frame:'desk',w:.9,h:.8},before={...desk};
 assert.equal(furnitureVariant('lab-v1',desk),'labBench');
 assert.ok(['officeDesk','monitorDesk'].includes(furnitureVariant('bank-v1',desk)));
 assert.ok(['workbench','monitorDesk'].includes(furnitureVariant('garage-v1',desk)));
 assert.equal(furnitureVariant('lab-v1',{...desk,frame:'safe'}),null);
 assert.deepEqual(desk,before);
 for(const id of ['lab-v1','warehouse-v1','bank-v1','garage-v1','radio-station-v1','barracks-v1','hotel-v1']){
  const level=levelById(id);const props=[...level.furniture,...level.builtins];
  const selected=props.map(p=>furnitureVariant(id,p,42)).filter(Boolean);
  assert.ok(selected.length>0,id);assert.ok(selected.every(key=>Object.hasOwn(FURNITURE_ART_FRAMES,key)),id);
  assert.deepEqual(selected,props.map(p=>furnitureVariant(id,p,42)).filter(Boolean));
 }
});
test('all twelve furniture drawings register using their trimmed atlas bounds',()=>{
 const frames=[];const scene={textures:{addImage:()=>({add:(...args)=>frames.push(args)})}};
 assert.equal(registerFurnitureArt(scene,{naturalWidth:1024,naturalHeight:768}),true);
 assert.equal(frames.length,12);assert.ok(frames.every(([,source,x,y,w,h])=>source===0&&w>0&&h>0&&x+w<=1024&&y+h<=768));
 assert.equal(registerFurnitureArt(scene,{naturalWidth:512,naturalHeight:512}),false);
});
