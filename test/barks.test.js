import test from 'node:test';
import assert from 'node:assert/strict';
import {barkFor,BARKS} from '../src/barks.js';
test('alert changes produce a line from the matching set',()=>{
 assert.ok(BARKS.suspect.includes(barkFor('patrol','suspect',1)));
 assert.ok(BARKS.investigate.includes(barkFor('patrol','investigate',2)));
 assert.ok(BARKS.combat.includes(barkFor('suspect','combat',3)));
 assert.ok(BARKS.calm.includes(barkFor('investigate','patrol',4)));
});
test('no bark without a meaningful change',()=>{
 for(const [p,m] of [['patrol','patrol'],[null,'patrol'],['combat','down'],['combat','suspect'],['suspect','investigate']])assert.equal(barkFor(p,m,0),null,p+'→'+m);
});
test('the seed picks lines deterministically',()=>{assert.equal(barkFor('patrol','suspect',5),barkFor('patrol','suspect',5));});
test('he says what he has seen, whoever he works for',async()=>{
 const {SEEN_BARKS}=await import('../src/barks.js');for(const why of Object.keys(SEEN_BARKS))for(const who of [null,'thug','police'])assert.ok(SEEN_BARKS[why].includes(barkFor('patrol','investigate',5,who,{why})));
 assert.ok(BARKS.investigate.includes(barkFor('patrol','investigate',2,null,{why:'toString'})));assert.ok(BARKS.calm.includes(barkFor('investigate','patrol',1,null,{why:'door'})));
});
