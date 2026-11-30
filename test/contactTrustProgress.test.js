import test from 'node:test';
import assert from 'node:assert/strict';
import {contractTrustProgress,contractRecordLabel,recordContractOutcome,contractContact,readContractRecord,writeContractRecord} from '../src/contracts.js';
test('trust privilege progress matches the actual contact threshold and resets independently',()=>{
 const id='discreet-intel';let record={};
 assert.deepEqual(contractTrustProgress(record,id),{remaining:3,required:3,streak:0,unlocked:false});
 for(let i=1;i<=4;i++){
  record=recordContractOutcome(record,{id,fulfilled:true}).record;
  const p=contractTrustProgress(record,id);
  assert.equal(p.remaining,Math.max(0,3-i));
  assert.equal(p.unlocked,contractContact(record,id).trust==='De confianza');
 }
 assert.match(contractRecordLabel(record,id),/Reconocimiento reservado disponible/);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};
 assert.ok(writeContractRecord(storage,record));
 record=readContractRecord(storage);
 record=recordContractOutcome(record,{id,fulfilled:false}).record;
 assert.equal(contractTrustProgress(record,id).remaining,3);
 assert.match(contractRecordLabel(record,id),/Reconocimiento reservado: 0\/3 contratos consecutivos/);
 assert.equal(contractTrustProgress(record,'pacifist').streak,0);
 assert.equal(contractTrustProgress(record,'__proto__'),null);
});
test('legacy and malformed records never unlock reserved intel without the required streak',()=>{
 const id='pacifist';
 for(const row of [{attempts:9,fulfilled:9},{attempts:2,fulfilled:2,streak:100},{attempts:'3',fulfilled:3,streak:3}]){
  const record={[id]:row};
  assert.equal(contractTrustProgress(record,id).unlocked,false);
 }
});
