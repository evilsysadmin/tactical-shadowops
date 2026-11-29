import test from 'node:test';
import assert from 'node:assert/strict';
import {readContractRecord,writeContractRecord,recordContractOutcome,contractRecordSummary,contractRecordLabel,sanitizeContractRecord} from '../src/contracts.js';
const ids=['silent-extraction','standing-team','discreet-intel','pacifist'];
test('contract record counts completed attempts and awards collection only once',()=>{
 let r={};
 for(const id of ids){
  const failed=recordContractOutcome(r,{id,fulfilled:false});assert.equal(failed.first,false);
  const success=recordContractOutcome(failed.record,{id,fulfilled:true});assert.equal(success.first,true);
  assert.equal(success.collection,id==='pacifist');r=success.record;
 }
 assert.deepEqual(contractRecordSummary(r),{types:4,totalTypes:4,collection:true});
 const retry=recordContractOutcome(r,{id:ids[0],fulfilled:true});
 assert.equal(retry.first,false);assert.equal(retry.collection,false);
 assert.deepEqual(retry.record[ids[0]],{attempts:3,fulfilled:2,streak:2,bestStreak:2});
 assert.match(contractRecordLabel(retry.record,ids[0]),/2\/3 cumplidos · 4\/4 tipos · Maestro de contratos/);
 assert.deepEqual(r[ids[0]],{attempts:2,fulfilled:1,streak:1,bestStreak:1});
 assert.deepEqual(recordContractOutcome(r,null).record,r);
 assert.deepEqual(recordContractOutcome(r,{id:'__proto__',fulfilled:true}).record,r);
});
test('contract record persists safely and rejects malformed counters',()=>{
 let raw;const storage={getItem:()=>raw,setItem:(_k,v)=>raw=v};
 const r=recordContractOutcome({}, {id:ids[0],fulfilled:true}).record;
 assert.ok(writeContractRecord(storage,r));assert.deepEqual(readContractRecord(storage),r);
 raw='{broken';assert.deepEqual(readContractRecord(storage),sanitizeContractRecord(null));
 raw=JSON.stringify({version:2,record:r});assert.deepEqual(readContractRecord(storage),sanitizeContractRecord(null));
 assert.deepEqual(sanitizeContractRecord({[ids[0]]:{attempts:2,fulfilled:99}})[ids[0]],{attempts:2,fulfilled:2,streak:0,bestStreak:0});
 assert.deepEqual(sanitizeContractRecord({[ids[0]]:{attempts:'5',fulfilled:5}})[ids[0]],{attempts:0,fulfilled:0,streak:0,bestStreak:0});
 assert.equal(writeContractRecord(null,r),false);
});

test('per-type streaks are independent, reset on failure and never infer historical results',()=>{
 const [a,b]=ids;let record=sanitizeContractRecord({[a]:{attempts:9,fulfilled:7}});
 assert.deepEqual(record[a],{attempts:9,fulfilled:7,streak:0,bestStreak:0});
 const commit=(id,fulfilled)=>{record=recordContractOutcome(record,{id,fulfilled}).record;};
 commit(a,true);commit(b,false);commit(a,true);assert.equal(record[a].streak,2);assert.equal(record[a].bestStreak,2);
 commit(a,false);assert.equal(record[a].streak,0);assert.equal(record[a].bestStreak,2);
 commit(a,true);assert.match(contractRecordLabel(record,a),/Racha: 1 · Mejor: 2/);
 assert.equal(record[b].streak,0);assert.equal(record[b].bestStreak,0);
 assert.deepEqual(sanitizeContractRecord({[a]:{attempts:5,fulfilled:3,streak:99,bestStreak:1}})[a],{attempts:5,fulfilled:3,streak:3,bestStreak:3});
 let raw;const storage={getItem:()=>raw,setItem:(_k,v)=>raw=v};assert.ok(writeContractRecord(storage,record));assert.deepEqual(readContractRecord(storage),record);
});
