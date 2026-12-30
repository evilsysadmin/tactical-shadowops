import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {sealSaveBackup,openSaveBackup} from './save-backup.mjs';
import {LIMIT} from './save-api.mjs';
const a='12345678-1234-4234-8234-123456789abc',b='12345678-1234-4234-9234-123456789abc';
const time=new Date('2026-01-02T03:04:05.000Z'),later=new Date('2026-01-02T03:05:06.000Z');
const record=(id=a,revision=1,xp=9)=>({_id:id,revision,snapshot_json:JSON.stringify({version:1,slots:{career:{version:1,operatives:{Vega:{xp}}}}}),updated_at:time});
test('sealed backup returns exact rows, byte-preserved snapshot, revisions and timestamps',()=>{
 const key=randomBytes(32),rows=[record(b,6,23),record(a,4)];
 const first=sealSaveBackup(rows,key,{now:()=>later}),second=sealSaveBackup(rows,key,{now:()=>later});
 assert.notDeepEqual(first,second);
 for(const row of rows){
  assert.equal(first.includes(Buffer.from(row._id)),false);
  assert.equal(first.includes(Buffer.from(row.snapshot_json)),false);
 }
 const restored=openSaveBackup(first,key);
 assert.deepEqual(restored,{createdAt:later.toISOString(),records:[rows[1],rows[0]]});
 assert.notEqual(restored.records[0].updated_at,time);
 assert.deepEqual(openSaveBackup(sealSaveBackup([],key),key).records,[]);
});
test('wrong key, truncation, appended bytes and modifications fail closed',()=>{
 const key=randomBytes(32),backup=sealSaveBackup([record()],key);
 assert.throws(()=>openSaveBackup(backup,randomBytes(32)),/backup rejected/);
 for(const index of [0,34,48,backup.length-1]){
  const altered=Buffer.from(backup);altered[index]^=1;
  assert.throws(()=>openSaveBackup(altered,key),/backup rejected/);
 }
 assert.throws(()=>openSaveBackup(backup.subarray(0,-1),key),/backup rejected/);
 assert.throws(()=>openSaveBackup(Buffer.concat([backup,Buffer.from([0])]),key),/backup rejected/);
 assert.throws(()=>sealSaveBackup([record()],Buffer.alloc(31)),/backup rejected/);
});
test('refuse malformed, duplicate, foreign, corrupt or oversized Mongo rows',()=>{
 const key=randomBytes(32),base=record();
 for(const rows of [[base,base],[{...base,_id:'another-account'}],[{...base,revision:0}],
  [{...base,revision:Number.MAX_SAFE_INTEGER+1}],[{...base,updated_at:'2026-01-02'}],
  [{...base,updated_at:new Date('bad')}],[{...base,snapshot_json:'not-json'}],
  [{...base,extra:'unexpected'}],[{...base,snapshot_json:'x'.repeat(LIMIT+1)}],
  [{...base,snapshot_json:JSON.stringify({version:2,slots:{}})}]]){
  assert.throws(()=>sealSaveBackup(rows,key),/backup rejected/);
 }
});
test('aggregate size is bounded before encryption, including JSON escaping',()=>{
 const key=randomBytes(32),rows=[];
 for(let i=0;i<100;i++){
  const id='12345678-1234-4234-8234-'+i.toString(16).padStart(12,'0');
  rows.push({...record(id),snapshot_json:JSON.stringify({version:1,slots:{economy:{version:1,note:'x'.repeat(400000)}}})});
 }
 assert.throws(()=>sealSaveBackup(rows,key),/backup rejected/);
});
