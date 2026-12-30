import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,makeSim} from '../src/sim.js';
import {createReachField,reachRims} from '../src/reachField.js';
const tile=(x,y,reserve=true)=>({x:x+.5,y:y+.5,reserve});
test('only the rim of the area is drawn, and one line where a shot stops fitting',()=>{
 assert.equal(reachRims([tile(0,0)]).outer.length,4);const two=reachRims([tile(0,0),tile(1,0,false)]);assert.equal(two.outer.length,6);assert.deepEqual(two.inner,[[1,0,1,1]]);assert.equal(reachRims([tile(0,0),tile(1,0)]).inner.length,0);
});
test('the search is shared between frames and starts over when something changes',()=>{
 let t=0;const field=createReachField({now:()=>t++,budget:2}),start=()=>[tile(0,0),null,tile(1,0),tile(2,0),null,tile(3,0)][Symbol.iterator]();
 assert.equal(field.update('a',start),null);let n=0,out=null;while(!(out=field.update('a',start))&&n++<9);assert.equal(out.length,4);assert.equal(field.update('a',start),out,'the same list while nothing moves');
 assert.equal(field.update('b',start),null);assert.equal(field.update(null,start),null);
});
test('a rival nobody has seen leaves no hole; once seen, his tile is out',()=>{
 const s=makeSim(MAP,{mode:'turns'}),a=s.state.agents[0],g=s.state.guards[0];s.state.guards=[g];Object.assign(a,{x:2.5,y:1.5});Object.assign(g,{x:4.5,y:1.5});
 const has=(known,x)=>[...s.reachableSamples(known)].some(p=>p&&p.x===x&&p.y===1.5);assert.equal(has([],4.5),true);assert.equal(has([g],4.5),false);assert.equal(has(undefined,4.5),false);
});
