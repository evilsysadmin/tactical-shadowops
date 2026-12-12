import test from 'node:test';
import assert from 'node:assert/strict';
import {readEconomy,beginEconomyRun,beginEconomyRunWithStock,acceptSideJobAdvance,corruptContractRecoveryStatus,recoverCorruptContract,ACTIVE_MISSION_KEY,CORRUPT_CONTRACT_ARCHIVE_PREFIX} from '../src/economy.js';
import {sideJobClosure} from '../src/mercenarySideJobs.js';
const key='tactical-shadowops:economy:v1',job={id:'rook-warehouse',scenario:'warehouse-v1'},broken='{"scenario":"warehouse-v1","sim":';
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
function active(funded=false){
 const s=storage();
 if(funded){
  s.setItem(key,JSON.stringify({version:1,starterWalletRepaired:true,balance:100,issued:2,settled:2,mercenary:{reputation:12,clients:{Rook:{attempts:2,completed:2,recent:[]}}}}));
  assert.equal(acceptSideJobAdvance(s,job.id,2).accepted,true);
 }
 const run=beginEconomyRunWithStock(s,{},undefined,undefined,0,undefined,job);
 assert.equal(run.accepted,true);
 s.setItem(ACTIVE_MISSION_KEY,broken);
 return {s,id:run.id,archive:CORRUPT_CONTRACT_ARCHIVE_PREFIX+run.id};
}
test('corrupt funded and ordinary contracts preserve exact bytes and settle once',()=>{
 for(const funded of [false,true]){
  const {s,id,archive}=active(funded),before=readEconomy(s);
  assert.deepEqual(corruptContractRecoveryStatus(s),{available:true,corrupt:true,run:id,id:job.id,amount:funded?22:0});
  assert.equal(recoverCorruptContract(s,id+1).accepted,false);
  const result=recoverCorruptContract(s,id);
  assert.equal(result.accepted,true);
  assert.equal(result.archiveKey,archive);
  assert.equal(result.cleanupPending,false);
  assert.equal(s.getItem(archive),broken);
  assert.equal(s.getItem(ACTIVE_MISSION_KEY),null);
  const after=readEconomy(s);
  assert.equal(after.balance,before.balance);
  assert.equal(after.mercenaryFinance?.debt??0,funded?22:0);
  assert.equal(sideJobClosure(after,job.id).success,false);
  assert.equal(recoverCorruptContract(s,id).accepted,false);
  assert.ok(beginEconomyRun(s));
 }
});
test('parseable or unreadable saves are not classified as corrupt JSON',()=>{
 const {s,id,archive}=active();
 for(const raw of ['null','{}','[]','{"version":99,"sim":{}}']){
  s.setItem(ACTIVE_MISSION_KEY,raw);
  assert.equal(corruptContractRecoveryStatus(s).available,false);
  assert.equal(recoverCorruptContract(s,id).accepted,false);
  assert.equal(s.getItem(ACTIVE_MISSION_KEY),raw);
 }
 const blocked={...s,getItem(k){if(k===ACTIVE_MISSION_KEY)throw Error('blocked');return s.getItem(k);}};
 assert.equal(recoverCorruptContract(blocked,id).accepted,false);
 assert.equal(s.getItem(archive),null);
});
test('archive collision and failed writes cannot consume the original mission',()=>{
 const {s,id,archive}=active(),before=readEconomy(s);
 s.setItem(archive,'different archive');
 assert.equal(recoverCorruptContract(s,id).accepted,false);
 assert.equal(s.getItem(archive),'different archive');
 s.removeItem(archive);
 const noArchive={...s,setItem(k,v){if(k===archive)throw Error('quota');s.setItem(k,v);}};
 assert.equal(recoverCorruptContract(noArchive,id).accepted,false);
 assert.equal(s.getItem(archive),null);
 const noWallet={...s,setItem(k,v){if(k===key)throw Error('quota');s.setItem(k,v);}};
 assert.equal(recoverCorruptContract(noWallet,id).accepted,false);
 assert.equal(s.getItem(archive),broken);
 assert.equal(s.getItem(ACTIVE_MISSION_KEY),broken);
 assert.deepEqual(readEconomy(s),before);
 assert.equal(recoverCorruptContract(s,id).accepted,true);
});
test('snapshot replaced during archival is preserved and wallet remains active',()=>{
 const {s,id,archive}=active(),before=readEconomy(s),replacement='{"futureSave":true}';
 const changed={...s,setItem(k,v){s.setItem(k,v);if(k===archive)s.setItem(ACTIVE_MISSION_KEY,replacement);}};
 assert.equal(recoverCorruptContract(changed,id).accepted,false);
 assert.equal(s.getItem(ACTIVE_MISSION_KEY),replacement);
 assert.deepEqual(readEconomy(s),before);
});
test('failed cleanup after committed closure retains the verified archive without duplicate settlement',()=>{
 const {s,id,archive}=active();
 const blocked={...s,removeItem(){throw Error('blocked');}};
 const result=recoverCorruptContract(blocked,id);
 assert.equal(result.accepted,true);
 assert.equal(result.cleanupPending,true);
 assert.equal(s.getItem(archive),broken);
 assert.equal(s.getItem(ACTIVE_MISSION_KEY),broken);
 assert.equal(recoverCorruptContract(s,id).accepted,false);
});
