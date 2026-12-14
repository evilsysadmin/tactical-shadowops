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

test('tall viewport centers oversized axes and preserves world-scale mapping',()=>{
 const tall=makeCamera(960,624,960,1440),fit=tall.fit();
 assert.deepEqual(tall.world(fit,480,720),{x:480,y:312});
 assert.deepEqual(tall.pan(fit,1000,1000),fit);
 const v=tall.fitBounds({left:48,right:336,top:48,bottom:336});
 assert.equal(v.zoom,2.5);assert.equal(v.x,192);assert.ok(v.y>=288);
 const p=tall.pan(v,9999,9999);assert.deepEqual(tall.world(p,960,1440),{x:960,y:624});
 const q=tall.zoom(fit,2,480,720);assert.deepEqual(tall.world(q,480,720),{x:480,y:312});
});

test('wide viewport exposes more horizontal world at the same scale',()=>{
 const wide=makeCamera(960,624,1440,624),v=wide.fit();
 assert.deepEqual(wide.world(v,720,312),{x:480,y:312});
 assert.deepEqual(wide.pan(v,999,999),v);
 const z=wide.zoom(v,2,720,312);
 assert.deepEqual(wide.world(z,0,312),{x:120,y:312});
 assert.deepEqual(wide.world(wide.pan(z,9999,0),1440,312),{x:960,y:312});
});

test('focus centers a single operative and preserves an existing useful zoom',()=>{
 const p={x:480,y:312};assert.deepEqual(c.focusPoints(c.fit(),[p]),{...p,zoom:1.75});
 assert.deepEqual(c.focusPoints(c.zoom(c.fit(),2.25),[p]),{...p,zoom:2.25});
 assert.deepEqual(c.focusPoints(c.fit(),[]),c.fit());
});
test('focus frames a dispersed squad and clamps map edges',()=>{
 const v=c.focusPoints(c.zoom(c.fit(),2.5),[{x:48,y:48},{x:912,y:576}]);assert.equal(v.zoom,1);assert.deepEqual(v,c.fit());
 const edge=c.focusPoints(c.fit(),[{x:12,y:12}]);assert.equal(c.world(edge,0,0).x,0);assert.equal(c.world(edge,0,0).y,0);
 const wide=makeCamera(960,624,1440,624);assert.equal(wide.focusPoints(wide.fit(),[{x:480,y:312}]).zoom,1.75);
});
