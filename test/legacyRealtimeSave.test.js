import test from 'node:test';
import assert from 'node:assert/strict';
import {isLegacyRealtimeSave,archiveLegacyRealtime,LEGACY_REALTIME_ARCHIVE} from '../src/legacyRealtimeSave.js';
const key='tactical-shadowops.mission.v1',raw=JSON.stringify({mode:'realtime',sim:{state:{mode:'realtime'}}});
const storage=()=>{const map=new Map([[key,raw]]);return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
test('legacy mode is recognized in envelope or snapshot',()=>{
 assert.equal(isLegacyRealtimeSave({mode:'realtime'}),true);
 assert.equal(isLegacyRealtimeSave({sim:{state:{mode:'realtime'}}}),true);
 assert.equal(isLegacyRealtimeSave({mode:'turns'}),false);
});
test('archive preserves exact snapshot before removing active save',()=>{
 const s=storage();assert.equal(archiveLegacyRealtime(s,key,raw),true);
 assert.equal(s.getItem(key),null);assert.equal(s.getItem(LEGACY_REALTIME_ARCHIVE),raw);
});
test('quota or archive collision cannot delete or replace the active save',()=>{
 const s=storage();s.setItem(LEGACY_REALTIME_ARCHIVE,'other');
 assert.equal(archiveLegacyRealtime(s,key,raw),false);assert.equal(s.getItem(key),raw);
 const t=storage();assert.equal(archiveLegacyRealtime({...t,setItem(){throw Error('quota');}},key,raw),false);
 assert.equal(t.getItem(key),raw);
});
test('changed or turn-based saves cannot be archived accidentally',()=>{
 const s=storage();s.setItem(key,JSON.stringify({mode:'turns'}));
 assert.equal(archiveLegacyRealtime(s,key,raw),false);
 assert.equal(archiveLegacyRealtime(s,key,s.getItem(key)),false);
});
