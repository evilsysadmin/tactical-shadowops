import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRoster} from './operativeRoster.js';
import {scopedStorage} from './accountStorage.js';
import {SAVE_SLOTS,captureSaveSnapshot,restoreSaveSnapshot} from './saveSnapshot.js';
function memory(){
 const map=new Map();
 return {get length(){return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
}
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const snapshot={version:1,slots:{roster:initialRoster(),economy:{version:1,wallet:99},campaign:{version:1,stages:[{},{},{}]},mission:{scenario:'lab-v1',mode:'turns',sim:{}}}};
test('capture and restore only explicit slots within the selected account',()=>{
 const raw=memory(),one=scopedStorage(raw,a),two=scopedStorage(raw,b);
 one.setItem('tactical-shadowops.audio-levels.v1','prefs');
 one.setItem('tactical-shadowops:score:v1','score');
 two.setItem(SAVE_SLOTS.economy,JSON.stringify({version:1,wallet:50}));
 const before=captureSaveSnapshot(one);
 assert.deepEqual(before.snapshot,{version:1,slots:{}});
 assert.deepEqual(restoreSaveSnapshot(one,snapshot,before.raw),{ok:true});
 const captured=captureSaveSnapshot(one);
 assert.deepEqual(captured.snapshot,snapshot);
 assert.deepEqual(restoreSaveSnapshot(one,{version:1,slots:{roster:initialRoster()}},captured.raw),{ok:true});
 assert.equal(one.getItem(SAVE_SLOTS.mission),null);
 assert.equal(one.getItem('tactical-shadowops.audio-levels.v1'),'prefs');
 assert.equal(one.getItem('tactical-shadowops:score:v1'),'score');
 assert.equal(JSON.parse(two.getItem(SAVE_SLOTS.economy)).wallet,50);
});
test('stale comparison, unknown versions and corrupt local state are protected',()=>{
 const s=memory(),before=captureSaveSnapshot(s);
 s.setItem(SAVE_SLOTS.economy,JSON.stringify({version:1,wallet:4}));
 assert.equal(restoreSaveSnapshot(s,snapshot,before.raw).reason,'local_changed');
 assert.equal(restoreSaveSnapshot(s,{version:2,slots:{}},captureSaveSnapshot(s).raw).reason,'invalid_snapshot');
 s.setItem(SAVE_SLOTS.roster,'broken');
 assert.throws(()=>captureSaveSnapshot(s));
 const raw={...captureSaveSnapshot(memory()).raw,economy:s.getItem(SAVE_SLOTS.economy),roster:'broken'};
 assert.equal(restoreSaveSnapshot(s,snapshot,raw).reason,'protected_local');
 assert.equal(s.getItem(SAVE_SLOTS.roster),'broken');
});
test('restore rolls back preceding writes on storage failure',()=>{
 const s=memory();s.setItem(SAVE_SLOTS.career,JSON.stringify({version:1,operatives:{Vega:{xp:5}}}));
 const before=captureSaveSnapshot(s),set=s.setItem;let fail=true;
 s.setItem=(k,v)=>{if(k===SAVE_SLOTS.roster&&fail){fail=false;throw Error('quota');}set(k,v);};
 assert.deepEqual(restoreSaveSnapshot(s,snapshot,before.raw),{ok:false,reason:'storage_failed',restored:true});
 assert.deepEqual(captureSaveSnapshot(s),before);
});

test('unreadable local storage protects the existing save without writes',()=>{
 const s=memory(),before=captureSaveSnapshot(s);let writes=0;
 s.getItem=()=>{throw Error('Storage unavailable');};
 s.setItem=()=>{writes++;};s.removeItem=()=>{writes++;};
 assert.deepEqual(restoreSaveSnapshot(s,snapshot,before.raw),{ok:false,reason:'protected_local'});
 assert.equal(writes,0);
});
test('restoration validates the exact same bytes used for comparison',()=>{
 const s=memory(),before=captureSaveSnapshot(s),get=s.getItem;let reads=0;
 s.getItem=k=>{reads++;return get(k);};
 assert.deepEqual(restoreSaveSnapshot(s,snapshot,before.raw),{ok:true});
 assert.equal(reads,Object.keys(SAVE_SLOTS).length);
});
