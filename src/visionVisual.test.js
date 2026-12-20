import test from 'node:test';
import assert from 'node:assert/strict';
import {drawVisionFan,guardVisionStyle,sensorVisionStyle} from './visionVisual.js';

test('guard visibility intensity follows threat and unknown modes stay subdued',()=>{
 const styles=['patrol','investigate','suspect','combat'].map(guardVisionStyle);
 for(let i=1;i<styles.length;i++){
  assert.ok(styles[i].fill>styles[i-1].fill);
  assert.ok(styles[i].edge>styles[i-1].edge);
 }
 assert.equal(guardVisionStyle('unknown'),styles[0]);
 assert.notEqual(sensorVisionStyle(false).color,styles[0].color);
 assert.ok(sensorVisionStyle(true).edge>sensorVisionStyle(false).edge);
});
test('fill bands and outline reuse one set of wall-clipped rays',()=>{
 const calls=[],rays=[];
 const gfx=Object.fromEntries(['fillStyle','lineStyle','beginPath','moveTo','lineTo','closePath','fillPath','strokePath'].map(key=>[key,(...args)=>calls.push([key,...args])]));
 drawVisionFan(gfx,{rayDistance:(x,y,a,r)=>{rays.push([x,y,a,r]);return a===0?1:r;}},{x:2,y:3,angle:0,arc:.5,range:4,samples:2,scale:10,style:guardVisionStyle('patrol')});
 assert.deepEqual(rays,[[2,3,-.5,4],[2,3,0,4],[2,3,.5,4]]);
 assert.deepEqual(calls.filter(c=>c[0]==='moveTo'),Array(3).fill(['moveTo',20,30]));
 const outer=calls.filter(c=>c[0]==='lineTo').slice(-3);
 assert.deepEqual(outer[1],['lineTo',30,30],'the outer fan keeps the wall-clipped distance');
 assert.deepEqual(outer[0][1].toFixed(6),(20+Math.cos(-.5)*40).toFixed(6));
 const inner=calls.filter(c=>c[0]==='lineTo')[0];
 assert.equal(inner[1].toFixed(6),(20+Math.cos(-.5)*40*.38).toFixed(6),'inner band stops at its fraction of the range');
 assert.deepEqual(calls.slice(-3).map(c=>c[0]),['closePath','fillPath','strokePath']);
});
