import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE_SLOTS,captureSaveSnapshot} from './saveSnapshot.js';
import {planSaveReconciliation,createSaveReconciliation} from './saveReconciliation.js';
const snapshot=wallet=>({version:1,slots:{economy:{version:1,wallet}}});
const blank={version:1,slots:{}};
function memory(wallet){
 const data=new Map();
 if(wallet!==undefined)data.set(SAVE_SLOTS.economy,JSON.stringify(snapshot(wallet).slots.economy));
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
test('startup decisions never merge two different versions implicitly',()=>{
 assert.deepEqual(planSaveReconciliation(blank,{status:'empty',revision:0}),{status:'ready',revision:0});
 assert.equal(planSaveReconciliation(snapshot(10),{status:'empty',revision:0}).status,'choose_upload');
 assert.equal(planSaveReconciliation(blank,{status:'available',revision:2,snapshot:snapshot(20)}).status,'restore_remote');
 assert.equal(planSaveReconciliation(snapshot(10),{status:'available',revision:2,snapshot:snapshot(20)}).status,'choose_version');
 assert.equal(planSaveReconciliation(snapshot(10),{status:'available',revision:2,snapshot:snapshot(10)}).status,'ready');
 assert.equal(planSaveReconciliation(blank,{status:'protected_save'}).status,'protected_remote');
});
test('restore only with a decision and unchanged local state',async()=>{
 const storage=memory(),transport={load:async()=>({status:'available',revision:2,snapshot:snapshot(20)})};
 const session=createSaveReconciliation({storage,transport});
 assert.equal((await session.start()).status,'restore_remote');
 assert.deepEqual(captureSaveSnapshot(storage).snapshot,blank);
 assert.equal((await session.choose('remote')).status,'ready');
 assert.deepEqual(captureSaveSnapshot(storage).snapshot,snapshot(20));
 assert.equal((await session.flush()).status,'unchanged');
 const changed=memory(10),other=createSaveReconciliation({storage:changed,transport});
 await other.start();changed.setItem(SAVE_SLOTS.economy,JSON.stringify(snapshot(11).slots.economy));
 assert.equal((await other.choose('remote')).status,'local_changed');
 assert.deepEqual(captureSaveSnapshot(changed).snapshot,snapshot(11));
});
test('save only after explicit upload, serialize and stop on conflict',async()=>{
 const storage=memory(10),calls=[];
 let finish;
 const transport={load:async()=>({status:'empty',revision:0}),save:(revision,s)=>{calls.push({revision,s});return new Promise(resolve=>{finish=resolve;});}};
 const session=createSaveReconciliation({storage,transport});
 assert.equal((await session.start()).status,'choose_upload');assert.equal(calls.length,0);
 const upload=session.choose('local');assert.equal((await session.flush()).status,'busy');
 finish({status:'saved',revision:1});assert.equal((await upload).status,'saved');
 storage.setItem(SAVE_SLOTS.economy,JSON.stringify(snapshot(12).slots.economy));
 const pending=session.flush();assert.equal((await session.flush()).status,'busy');
 finish({status:'conflict'});assert.equal((await pending).status,'conflict');
 assert.equal((await session.flush()).status,'conflict');assert.equal(calls.length,2);
 assert.deepEqual(captureSaveSnapshot(storage).snapshot,snapshot(12));
});
test('outage or missing acknowledgement never enables more writes',async()=>{
 const storage=memory(10),transport={load:async()=>({status:'empty',revision:0}),save:async()=>({status:'saved',revision:7})};
 const session=createSaveReconciliation({storage,transport});await session.start();
 assert.equal((await session.choose('local')).status,'local_only');
 assert.equal((await session.flush()).status,'local_only');
});

test('local edits during initial load never silently authorize writes',async()=>{
 const storage=memory(10);let finish;
 const transport={load:()=>new Promise(resolve=>{finish=resolve;})};
 const session=createSaveReconciliation({storage,transport});
 const pending=session.start();
 storage.setItem(SAVE_SLOTS.economy,JSON.stringify(snapshot(12).slots.economy));
 finish({status:'available',revision:2,snapshot:snapshot(10)});
 assert.equal((await pending).status,'local_changed');
 assert.equal((await session.flush()).status,'local_changed');
});
test('stopped reconciliation ignores late server acknowledgements',async()=>{
 const storage=memory();let finish;
 const transport={load:async()=>({status:'empty',revision:0}),save:()=>new Promise(resolve=>{finish=resolve;})};
 const session=createSaveReconciliation({storage,transport});
 await session.start();storage.setItem(SAVE_SLOTS.economy,JSON.stringify(snapshot(10).slots.economy));
 const pending=session.flush();session.stop();finish({status:'saved',revision:1});
 assert.equal((await pending).status,'stopped');
 assert.equal((await session.flush()).status,'stopped');
});

test('a new game replaces the account copy only on the explicit replace choice',async()=>{
 const saves=[];
 const transport={load:async()=>({status:'available',revision:2,snapshot:snapshot(20)}),save:async(revision,s)=>{saves.push([revision,s]);return {status:'saved',revision:revision+1};}};
 const session=createSaveReconciliation({storage:memory(),transport});
 assert.equal((await session.start()).status,'restore_remote');
 assert.equal((await session.choose('local')).status,'restore_remote','an empty local save never silently overwrites the account');
 assert.deepEqual(saves,[]);
 assert.deepEqual(await session.choose('replace'),{status:'saved',revision:3});
 assert.deepEqual(saves,[[2,blank]]);
 assert.equal(session.status(),'ready');
});
