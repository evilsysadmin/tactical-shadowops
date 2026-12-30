import test from 'node:test';
import assert from 'node:assert/strict';
import {LOOSE_ENDS,looseEnd,normalizeLooseEnds,settleLooseEnd} from '../src/looseEnds.js';
import {decideLooseEnd,readEconomy,sanitizeEconomy} from '../src/economy.js';
import {clientMemoryVoice} from '../src/clientMemoryVoice.js';
import {SIDE_JOBS} from '../src/mercenarySideJobs.js';
const done=(id,extra={})=>({...sanitizeEconomy(null),issued:3,settled:3,balance:100,mercenary:{reputation:10,clients:{[LOOSE_ENDS[id].client]:{attempts:1,completed:1,failed:0,totalPaid:230,recent:[]}},closed:{[id]:{id,run:3,success:true,paid:230}}},...extra});
test('every find belongs to a real job of that client and offers three ways out',()=>{
 for(const [id,end] of Object.entries(LOOSE_ENDS)){assert.equal(SIDE_JOBS.find(j=>j.id===id)?.client,end.client);assert.deepEqual(end.options.map(o=>o.id),['back','keep','squeeze']);assert.equal(end.options[0].money,0);}
});
test('it lies on the table only after last night, and only once',()=>{
 const w=done('rook-docks');assert.equal(looseEnd(w).id,'rook-docks');
 assert.equal(looseEnd({...w,settled:4,issued:4}),null,'the next night it is gone');assert.equal(looseEnd({...w,issued:4}),null,'nobody decides it while out');
 assert.equal(looseEnd({...w,mercenary:{...w.mercenary,closed:{'rook-docks':{run:3,success:false}}}}),null);
 const made=settleLooseEnd(w,'rook-docks','squeeze');assert.equal(made.record.balance,420);assert.equal(made.record.mercenary.reputation,7);
 assert.equal(looseEnd(made.record),null);assert.equal(settleLooseEnd(made.record,'rook-docks','keep').accepted,false);assert.equal(settleLooseEnd(w,'rook-docks','burn').accepted,false);
});
test('the decision survives a reload and the client brings it up',()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 store.setItem('tactical-shadowops:economy:v1',JSON.stringify({...done('rook-docks'),version:1}));
 assert.equal(decideLooseEnd(store,'rook-docks','back').accepted,true);
 const w=readEconomy(store);assert.deepEqual(w.looseEnds,{'rook-docks':'back'});assert.equal(w.mercenary.reputation,12);
 assert.match(clientMemoryVoice(w,'Rook').message,/sobre/);assert.equal(decideLooseEnd(store,'rook-docks','keep').accepted,false);
 assert.deepEqual(normalizeLooseEnds({'rook-docks':'burn',other:'back'}),{});assert.deepEqual(normalizeLooseEnds(null),{});
});
