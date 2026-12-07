import test from 'node:test';
import assert from 'node:assert/strict';
import {doorFinish,doorVisual,drawDoor} from '../src/sceneryFx.js';
test('all industrial door relief is bounded and status follows actual state',()=>{
 for(const door of [{open:false,progress:0},{open:false,progress:.19},{open:false,progress:1},{open:true,progress:0}]){
  const marks=doorFinish(door,.38);
  assert.ok(marks.length>=20);
  assert.equal(marks.filter(m=>m.color===doorVisual(door,.38).color).length,2);
  for(const {rect:[x,y,w,h],alpha} of marks){
   assert.ok([x,y,w,h,alpha].every(Number.isFinite));
   assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=48+1e-8&&y+h<=48+1e-8);
   assert.ok(alpha>0&&alpha<=1);
  }
 }
});
test('both orientations scale within the same tile and do not mutate door state',()=>{
 for(const vertical of [false,true])for(const S of [24,48,96]){
  const d=Object.freeze({x:3,y:7,open:false,progress:.19});
  const rects=[];
  drawDoor({fillStyle(){},fillRect(...r){rects.push(r)}},d,vertical,S,.38);
  assert.ok(rects.length>20);
  for(const [x,y,w,h] of rects)assert.ok(x>=3*S&&y>=7*S&&x+w<=4*S+1e-8&&y+h<=8*S+1e-8);
 }
});
