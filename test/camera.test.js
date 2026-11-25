import test from 'node:test';import assert from 'node:assert/strict';import {makeCamera,canvasPoint} from '../src/camera.js';
const c=makeCamera(960,624);
test('fit covers entire map and ignores pan',()=>{const v=c.fit();assert.deepEqual(c.pan(v,999,-999),v);assert.deepEqual(c.world(v,0,0),{x:0,y:0});});
test('zoom preserves pointer world position away from edges',()=>{const v=c.zoom(c.fit(),2,600,350);assert.deepEqual(c.world(v,600,350),{x:600,y:350});});
test('pan and zoom clamp all edges',()=>{const v=c.pan(c.zoom(c.fit(),99),9999,-9999);assert.equal(v.zoom,2.5);assert.deepEqual(c.world(v,960,0),{x:960,y:0});assert.deepEqual(c.zoom(v,0),c.fit());});

test('canvas input uses current resized bounds, including centered letterboxing',()=>{
 for(const rect of [{left:100,top:120,width:720,height:468},{left:240,top:95,width:480,height:312}]){
  assert.deepEqual(canvasPoint(rect,rect.left+rect.width/5,rect.top+rect.height/2,960,624),{x:192,y:312});
  assert.equal(canvasPoint(rect,rect.left-1,rect.top,960,624),null);
 }
 assert.equal(canvasPoint({left:0,top:0,width:0,height:0},0,0,960,624),null);
});
