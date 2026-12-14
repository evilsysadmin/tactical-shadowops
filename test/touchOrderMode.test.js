import test from 'node:test';
import assert from 'node:assert/strict';
import {createTouchOrderMode} from '../src/touchOrderMode.js';

test('context target is one-shot and only a completed tap produces a point',()=>{
 const mode=createTouchOrderMode();
 assert.equal(mode.begin(1,10,20),false);
 mode.arm();assert.equal(mode.begin(1,10,20),true);
 assert.equal(mode.finish(2,10,20,true),null);
 assert.equal(mode.armed,true);
 assert.deepEqual(mode.finish(1,12,21,true),{x:12,y:21});
 assert.equal(mode.armed,false);
 assert.equal(mode.finish(1,12,21,true),null);
});
test('drag, multi-touch and release outside cannot produce a target',()=>{
 for(const kind of ['drag','multi','outside']){
  const mode=createTouchOrderMode();mode.arm();mode.begin(1,10,20);
  if(kind==='drag')mode.move(1,30,20);
  if(kind==='multi')mode.begin(2,10,20);
  assert.equal(mode.finish(1,10,20,kind!=='outside'),null);
  assert.equal(mode.armed,false);
 }
});
test('cancellation discards a pending target',()=>{
 const mode=createTouchOrderMode();mode.arm();mode.begin(1,0,0);mode.cancel();
 assert.equal(mode.armed,false);assert.equal(mode.finish(1,0,0,true),null);
});
