import test from 'node:test';
import assert from 'node:assert/strict';
import {contractConversation} from '../src/contractConversation.js';
const wallet=(rep=0,completed=0)=>({balance:100,issued:3,settled:3,mercenary:{reputation:rep,clients:completed?{Rook:{attempts:completed,completed}}:{}}});
test('unavailable contracts cannot be discussed and questions never mutate the wallet',()=>{
 const w=wallet(),before=JSON.stringify(w);
 assert.equal(contractConversation(w,'iris-warehouse-rescue'),null);
 for(const topic of ['brief','conditions','price','advance']){
  const view=contractConversation(w,'rook-warehouse',topic);assert.equal(view.standard,90);assert.equal(view.negotiated,null);assert.equal(view.advance,null);
 }
 assert.equal(JSON.stringify(w),before);
});
test('negotiation and advances reflect canonical eligibility and exact amounts',()=>{
 const w=wallet(20,3);
 assert.equal(contractConversation(w,'rook-warehouse','price').negotiated,108);
 assert.match(contractConversation(w,'rook-warehouse','price').message,/108 CR/);
 assert.equal(contractConversation(w,'rook-warehouse','advance').advance,22);
 assert.equal(contractConversation({...w,mercenaryFinance:{debt:10}},'rook-warehouse','advance').advance,null);
 const funded={...w,mercenaryFinance:{debt:0,advance:{id:'rook-warehouse',amount:22,run:null}}};
 assert.equal(contractConversation(funded,'rook-warehouse','price').negotiated,null);
 assert.equal(contractConversation(funded,'rook-warehouse','advance').blocked,true);
});
test('recorded client restrictions deny concessions even at high reputation',()=>{
 const w={...wallet(80,3),issued:5,settled:5,mercenary:{reputation:80,clients:{Mantis:{attempts:3,completed:3}},story:{helix:{run:1,choice:'cipher',completedRun:5}}}};
 const view=contractConversation(w,'mantis-helix','price');
 assert.equal(view.negotiated,null);assert.equal(view.advance,null);assert.match(view.message,/no admite contraofertas/);
});
