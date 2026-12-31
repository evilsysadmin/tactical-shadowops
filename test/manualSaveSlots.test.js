import test from 'node:test';
import assert from 'node:assert/strict';
import {manualSaves,saveManualSlot,loadManualSlot,MANUAL_SAVE_KEY} from '../src/manualSaveSlots.js';
import {SAVE_SLOTS} from '../src/saveSnapshot.js';
import {resetLocalProgress} from '../src/localProgressReset.js';
function memory(){
 const map=new Map();
 return {get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
}
test('manual slots keep independent snapshots and survive a new game',()=>{
 const store=memory(),wallet=balance=>JSON.stringify({version:1,balance});
 store.setItem('tactical-shadowops.press.v1','first paper');store.setItem(SAVE_SLOTS.economy,wallet(100));assert.equal(saveManualSlot(store,0).ok,true);
 store.setItem('tactical-shadowops.press.v1','second paper');store.setItem(SAVE_SLOTS.economy,wallet(500));assert.equal(saveManualSlot(store,1).ok,true);
 assert.equal(resetLocalProgress(store).ok,true);assert.ok(store.getItem(MANUAL_SAVE_KEY));
 assert.equal(loadManualSlot(store,0).ok,true);assert.equal(store.getItem(SAVE_SLOTS.economy),wallet(100));assert.equal(store.getItem('tactical-shadowops.press.v1'),'first paper');
 assert.equal(loadManualSlot(store,1).ok,true);assert.equal(store.getItem(SAVE_SLOTS.economy),wallet(500));assert.equal(store.getItem('tactical-shadowops.press.v1'),'second paper');
 assert.equal(manualSaves(store).slots[2],null);
 assert.equal(loadManualSlot(store,2).ok,false);assert.equal(store.getItem(SAVE_SLOTS.economy),wallet(500));assert.equal(store.getItem('tactical-shadowops.press.v1'),'second paper');
});
test('invalid manual saves are preserved and do not replace the current game',()=>{
 const store=memory();store.setItem(MANUAL_SAVE_KEY,'broken');store.setItem(SAVE_SLOTS.economy,'{"version":1,"balance":10}');
 assert.equal(manualSaves(store).ok,false);assert.equal(saveManualSlot(store,0).ok,false);assert.equal(loadManualSlot(store,0).ok,false);
 assert.equal(store.getItem(MANUAL_SAVE_KEY),'broken');assert.equal(store.getItem(SAVE_SLOTS.economy),'{"version":1,"balance":10}');
});
