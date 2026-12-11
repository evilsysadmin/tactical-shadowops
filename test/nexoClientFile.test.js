import test from 'node:test';
import assert from 'node:assert/strict';
import {clientFile} from '../src/nexoClientFile.js';

test('contact identity does not fabricate history or trust from global reputation',()=>{
 const record={settled:10,mercenary:{reputation:100}};
 assert.deepEqual(clientFile(record,'Rook'),{alias:'Rook',mark:'R',tone:'rook',recent:[],message:null});
 assert.equal(clientFile(record,'__proto__'),null);
});
test('contact history uses validated settled contracts and original payment',()=>{
 const record={settled:4,mercenary:{clients:{Rook:{attempts:2,completed:1,recent:[
  {id:'rook-docks',run:4,success:false,paid:0},
  {id:'mantis-helix',run:3,success:true,paid:300},
  {id:'rook-warehouse',run:2,success:true,paid:90}
 ]}}}};
 assert.deepEqual(clientFile(record,'Rook').recent,[
  {title:'Manifiesto de carga',success:false,paid:0},
  {title:'Documentación extraviada',success:true,paid:90}
 ]);
 assert.equal(clientFile(record,'Mantis').recent.length,0);
});
test('Helix messages only appear after the authored branch is completed',()=>{
 const record={settled:3,mercenary:{story:{helix:{run:1,choice:'cipher'}}}};
 assert.equal(clientFile(record,'Mantis').message,null);
 assert.equal(clientFile(record,'Cipher').message,null);
 record.mercenary.story.helix.completedRun=3;
 assert.match(clientFile(record,'Mantis').message,/no habrá anticipos/);
 assert.match(clientFile(record,'Cipher').message,/Registros verificados/);
 assert.equal(clientFile(record,'Iris').message,null);
});
