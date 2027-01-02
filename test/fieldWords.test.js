import test from 'node:test';
import assert from 'node:assert/strict';
import {spreadWords} from '../src/fieldWords.js';
const box=(left,top,w=60,h=14,more={})=>({left,right:left+w,top,bottom:top+h,...more}),moved=(w,d)=>({...w,top:w.top+d,bottom:w.bottom+d});
const apart=list=>list.every((a,i)=>list.slice(i+1).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));

test('words over the same head are all readable and the figure stays put',()=>{
 const words=[box(100,100,60,14,{fixed:true}),box(95,98),box(90,104,120),box(110,96)],d=spreadWords(words);
 assert.equal(d[0],0);assert.ok(d.slice(1).every(v=>v<=0));assert.ok(apart(words.map((w,i)=>moved(w,d[i]))));
});
test('who is alone stays where they were',()=>{
 assert.deepEqual(spreadWords([box(0,50),box(200,50)]),[0,0]);assert.deepEqual(spreadWords([]),[]);
});
test('what has climbed does not come back down while it lasts',()=>{
 assert.deepEqual(spreadWords([box(0,50,60,14,{held:-20})]),[-20]);
});
test('with no room above they go below',()=>{
 const words=[box(0,4,60,14,{fixed:true}),box(0,6)],d=spreadWords(words,0);assert.ok(d[1]>0);assert.ok(apart(words.map((w,i)=>moved(w,d[i]))));
});
