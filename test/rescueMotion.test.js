import test from 'node:test';
import assert from 'node:assert/strict';
import {rescueMotionFrame} from '../src/rescueMotion.js';
import {createRescueTarget,followRescueTarget} from '../src/rescueTarget.js';
test('escort movement updates heading and actual stride; idle and walk frames differ',()=>{
 const t={...createRescueTarget({id:'nephew',name:'Sobrino',x:1.5,y:1.5}),released:true,leader:0},a={x:4.5,y:1.5,hp:100};
 assert.equal(rescueMotionFrame(t),10);followRescueTarget(t,[a],.4,()=>true);assert.equal(t.angle,0);assert.ok(Math.abs(t.stride-.4)<1e-8);const first=rescueMotionFrame(t,true);assert.ok(first>0&&first<5);followRescueTarget(t,[a],.4,()=>true);assert.notEqual(rescueMotionFrame(t,true),first);assert.equal(rescueMotionFrame(t,false),0);
});
test('all eight headings choose disjoint idle and walking cells and old snapshots still render',()=>{
 for(let i=0;i<8;i++){assert.equal(rescueMotionFrame({angle:i*Math.PI/4}),i*5);assert.equal(rescueMotionFrame({angle:i*Math.PI/4,stride:.1},true),i*5+1);}
 assert.equal(rescueMotionFrame({}),10);
});
