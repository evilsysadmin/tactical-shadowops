import test from 'node:test';
import assert from 'node:assert/strict';
import {STAIN,bodySign,breaths,stainDrops} from '../src/bodySigns.js';

test('a body says how it got there',()=>{
 assert.equal(bodySign({hp:0,shotDown:true}),'stain');assert.equal(bodySign({hp:0,asleep:true,dead:true}),'stain');
 assert.equal(bodySign({hp:0,asleep:true},3),'asleep');assert.equal(bodySign({hp:0,asleep:true,shaken:3},3),'stirring');assert.equal(bodySign({hp:0,asleep:true,shaken:1},6),'asleep');
 for(const g of [null,{hp:40,asleep:true},{hp:0,stashed:true,shotDown:true},{hp:0,dog:true},{hp:0,surrendered:true}])assert.equal(bodySign(g),null);
});
test('a stain is always the same one and only spreads',()=>{
 assert.deepEqual(stainDrops(3),stainDrops(3));assert.notDeepEqual(stainDrops(3),stainDrops(4));assert.equal(stainDrops(3).length,STAIN.drops);
 const small=stainDrops(3,0),big=stainDrops(3,1);assert.ok(small.every((d,i)=>d.r<big[i].r));assert.deepEqual(stainDrops(3,9),big);
 assert.ok(big.every(d=>Math.hypot(d.dx,d.dy)+d.r<33),'it stays by the body');
});
test('breathing fades in and out, and holds still when asked to',()=>{
 for(const t of [0,1.3,7.7])assert.ok(breaths(t).every(b=>b.alpha>=0&&b.alpha<=.85));
 assert.deepEqual(breaths(1,true),breaths(5,true));assert.ok(breaths(0,true).every(b=>b.alpha>.4));
});
