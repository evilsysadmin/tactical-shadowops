import test from 'node:test';
import assert from 'node:assert/strict';
import {contractContact,contractRecordLabel,recordContractOutcome,readContractRecord,writeContractRecord} from '../src/contracts.js';
test('each contract has a distinct fictional handler and unassessed initial trust',()=>{
 const ids=['silent-extraction','standing-team','discreet-intel','pacifist'];
 assert.equal(new Set(ids.map(id=>contractContact({},id).name)).size,4);
 for(const id of ids)assert.equal(contractContact({},id).trust,'Sin evaluar');
 assert.equal(contractContact({},'__proto__'),null);
 assert.equal(contractContact({},'unknown'),null);
});
test('handler trust follows actual contract performance, independently and reversibly',()=>{
 let record={};const id='discreet-intel';
 const commit=fulfilled=>{record=recordContractOutcome(record,{id,fulfilled}).record;};
 commit(true);commit(true);assert.equal(contractContact(record,id).trust,'Sin evaluar');
 commit(true);assert.equal(contractContact(record,id).trust,'De confianza');
 commit(false);assert.equal(contractContact(record,id).trust,'Prudente');
 for(let i=0;i<3;i++)commit(false);
 assert.equal(contractContact(record,id).trust,'Escéptico');
 assert.equal(contractContact(record,'standing-team').trust,'Sin evaluar');
 for(let i=0;i<3;i++)commit(true);
 assert.equal(contractContact(record,id).trust,'De confianza');
 assert.match(contractRecordLabel(record,id),/Enlace: Cipher \(De confianza\)/);
 let raw;const storage={setItem:(_k,v)=>raw=v,getItem:()=>raw};
 assert.ok(writeContractRecord(storage,record));
 assert.deepEqual(contractContact(readContractRecord(storage),id),contractContact(record,id));
});
test('legacy contract records can be assessed without inventing a historical streak',()=>{
 const id='pacifist';
 assert.equal(contractContact({[id]:{attempts:10,fulfilled:10}},id).trust,'Prudente');
 assert.equal(contractContact({[id]:{attempts:'10',fulfilled:10}},id).trust,'Sin evaluar');
});
