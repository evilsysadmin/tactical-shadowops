import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldArtTurn,FIELD_ART} from '../src/fieldArtTurn.js';
const setup=()=>{const queue=[],doc={open:false,body:{dataset:{deployment:'selection'}},querySelector(){return this.open?{}:null;}};let loads=0;const tick=fieldArtTurn(()=>loads++,{doc,later:(run,ms)=>queue.push([run,ms])});return {doc,queue,tick,loads:()=>loads};};
test('the map drawings wait at the base and load once when a job is prepared',()=>{
 const t=setup();t.tick();assert.equal(t.loads(),0);t.doc.body.dataset.deployment='briefing';t.tick();t.tick();assert.equal(t.loads(),1);t.queue.shift()[0]();assert.equal(t.loads(),1);
});
test('an idle base loads them too, but never while a room is open',()=>{
 const t=setup();assert.equal(t.queue[0][1],FIELD_ART.rest);t.doc.open=true;t.queue.shift()[0]();assert.equal(t.loads(),0);assert.equal(t.queue[0][1],FIELD_ART.again);t.doc.open=false;t.queue.shift()[0]();assert.equal(t.loads(),1);
});
