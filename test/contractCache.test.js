import test from 'node:test';
import assert from 'node:assert/strict';
import {contractCache,extraPapersItem} from '../src/contractCache.js';
import {collectedSalvage,objectiveSalvage} from '../src/missionSalvage.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const job=SIDE_JOBS.find(j=>j.id==='rook-warehouse');
test('a contract no longer hands out an optic with every folder',()=>{
 assert.equal(contractCache(null),null);assert.deepEqual(contractCache(job,1,0),{find:null});
 const state={guards:[],objectiveSalvageRecovered:true,intelSalvageRecovered:true,intel:{collected:true},contractCache:{find:null}};
 assert.deepEqual(collectedSalvage(state),[]);assert.deepEqual(collectedSalvage({...state,contractCache:{find:'optic'}}).map(e=>e.id),['optic']);
 assert.deepEqual(objectiveSalvage('primary').map(e=>e.id),['optic'],'free operations and old saves keep theirs');
});
test('luck is rare, needs a name and does not change when tried again',()=>{
 const nights=Array.from({length:700},(_,i)=>contractCache(job,i+1,40).find),lucky=nights.filter(Boolean).length;
 assert.ok(lucky>60&&lucky<140,String(lucky));assert.deepEqual(contractCache(job,5,40),contractCache(job,5,40));
});
test('the other papers are paid, unless they were the job',()=>{
 assert.deepEqual(extraPapersItem({id:'x'},{intelSecured:true},90),{label:'Los otros papeles',credits:25});
 assert.equal(extraPapersItem({id:'x',requiresIntel:true},{intelSecured:true},90),null);assert.equal(extraPapersItem({id:'x'},{intelSecured:false},90),null);
});
