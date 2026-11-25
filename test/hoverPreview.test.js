import test from 'node:test';
import assert from 'node:assert/strict';
import {makeHoverQueue} from '../src/hoverPreview.js';
test('latest destination survives throttle and resolves without another pointer event',()=>{
 const q=makeHoverQueue(),seen=[];
 q.push({x:1,y:1});assert.equal(q.flush(0,p=>seen.push(p)),true);
 q.push({x:2,y:2});q.push({x:3,y:3});
 assert.equal(q.flush(20,p=>seen.push(p)),false);
 assert.equal(q.flush(60,p=>seen.push(p)),true);
 assert.deepEqual(seen,[{x:1,y:1},{x:3,y:3}]);
 assert.equal(q.flush(120,p=>seen.push(p)),false);
});
test('leaving, selecting or clicking cancels pending hover work',()=>{
 const q=makeHoverQueue();q.push({x:1,y:2});q.flush(0,()=>{});
 q.push({x:8,y:8});q.clear();
 assert.equal(q.flush(100,()=>assert.fail('stale hover')),false);
 q.push({x:4,y:5});assert.equal(q.flush(101,p=>assert.deepEqual(p,{x:4,y:5})),true);
});
