import test from 'node:test';
import assert from 'node:assert/strict';
import {clientFile,clientPortraitUrl,mountClientPortrait} from '../src/nexoClientFile.js';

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

test('portrait paths are versioned and restricted to known client aliases',()=>{
 for(const client of ['Rook','Mantis','Iris','Cipher']){
  assert.equal(clientPortraitUrl(client),'https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/clients/v1/'+client.toLowerCase()+'-portrait.webp');
 }
 assert.equal(clientPortraitUrl('Canal anónimo'),null);
 assert.equal(clientPortraitUrl('__proto__'),null);
});
test('client portrait retains the initial until a valid image loads and on failure',()=>{
 const make=()=>({textContent:'R',dataset:{},hidden:false,naturalWidth:0,classList:{add(){}},addEventListener(key,fn){this[key]=fn;},replaceChildren(...nodes){this.children=nodes;}});
 const mark=make();mark.ownerDocument={createElement:make};
 mountClientPortrait(mark,'Rook');
 const [initial,img]=mark.children;
 assert.equal(initial.textContent,'R');assert.equal(initial.hidden,false);assert.equal(img.hidden,true);
 img.error();assert.equal(mark.dataset.portraitState,'fallback');assert.equal(initial.hidden,false);
 const other=make();other.ownerDocument=mark.ownerDocument;mountClientPortrait(other,'Rook');
 const [initial2,img2]=other.children;img2.naturalWidth=512;img2.load();
 assert.equal(other.dataset.portraitState,'ready');assert.equal(initial2.hidden,true);assert.equal(img2.hidden,false);
});
