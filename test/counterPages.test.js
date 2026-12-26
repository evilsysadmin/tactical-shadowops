import test from 'node:test';
import assert from 'node:assert/strict';
import {pageStarts} from '../src/counterPages.js';
test('a counter splits what does not fit into pages without losing a piece',()=>{
 assert.deepEqual(pageStarts(0,()=>0),[0]);assert.deepEqual(pageStarts(5,()=>9),[0]);
 assert.deepEqual(pageStarts(7,()=>3),[0,3,6]);assert.deepEqual(pageStarts(3,()=>0),[0,1,2],'a giant piece still gets its own page');
});
