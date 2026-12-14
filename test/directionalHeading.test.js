import test from 'node:test';
import assert from 'node:assert/strict';
import {stableHeadingIndex,makeDirectionalHeading} from '../src/directionalHeading.js';
import {idleDirection,directionalIdlePose} from '../src/directionalIdle.js';
import {directionalWalkPose} from '../src/directionalWalk.js';
import {directionalAimPose} from '../src/directionalAim.js';
const rad=d=>d*Math.PI/180;
test('small oscillations around each of eight boundaries retain the authored sector in both directions',()=>{
 for(let i=0;i<8;i++){
  const next=(i+1)%8,boundary=i*45+22.5;
  for(const delta of [-3,-1,0,1,3]){
   assert.equal(stableHeadingIndex(rad(boundary+delta),i),i);
   assert.equal(stableHeadingIndex(rad(boundary+delta),next),next);
  }
  assert.equal(stableHeadingIndex(rad(boundary+5),i),next);
  assert.equal(stableHeadingIndex(rad(boundary-5),next),i);
 }
});
test('large turns choose the nearest direction directly; wrap and malformed input are safe',()=>{
 assert.equal(stableHeadingIndex(rad(179),0),4);
 assert.equal(stableHeadingIndex(rad(-179),4),4);
 assert.equal(stableHeadingIndex(rad(360+28),0),1);
 assert.equal(stableHeadingIndex(rad(-28),0),7);
 assert.equal(stableHeadingIndex(NaN,3),3);
 assert.equal(stableHeadingIndex(Infinity),0);
 assert.equal(stableHeadingIndex(0,99),0);
});
test('actors retain independent heading histories, shared across pose and weapon changes',()=>{
 const headings=makeDirectionalHeading(),a={hp:100},b={hp:100};
 assert.equal(idleDirection(headings.sample(a,rad(20))),'e');
 assert.equal(idleDirection(headings.sample(b,rad(25))),'se');
 const angle=headings.sample(a,rad(25));
 const loaded=new Set(['vega-pistol','vega-smg']);
 assert.equal(directionalIdlePose('vega',{frame:'idle'},angle,loaded,undefined,'pistol').frame,'e');
 assert.equal(directionalWalkPose('vega',{frame:'walkA'},angle,.25,loaded,'smg').frame,'e-2');
 assert.equal(directionalAimPose('vega',{frame:'aim'},angle,'smg',loaded).frame,'e');
 assert.equal(idleDirection(headings.sample(b,rad(20))),'se');
 a.hp=0;headings.sample(a,rad(25));a.hp=100;
 assert.equal(idleDirection(headings.sample(a,rad(25))),'se');
 b.downed=true;headings.sample(b,rad(20));b.downed=false;
 assert.equal(idleDirection(headings.sample(b,rad(20))),'e');
});
