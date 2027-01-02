import test from 'node:test';
import assert from 'node:assert/strict';
import {takenPops} from '../src/rummage.js';
const find=list=>({x:4,y:5,list});

test('what came off a body rises from it one line at a time',()=>{
 const pops=takenPops(find([{kind:'gun',text:'Makarov PM'},{kind:'rounds',text:'+7 balas'}]),10);
 assert.deepEqual(pops.map(p=>p.text),['Makarov PM','+7 balas']);assert.deepEqual(pops.map(p=>p.order),[0,1]);assert.ok(pops[1].at>pops[0].at);assert.notEqual(pops[0].color,pops[1].color);
});
test('a long list ends in a count that adds up, and empty pockets say so',()=>{
 const pops=takenPops(find(Array.from({length:7},(_,i)=>({kind:'gun',text:'Cosa '+i}))),0);
 assert.equal(pops.length,4);assert.equal(pops.at(-1).text,'y 4 cosas más');
 assert.deepEqual(takenPops(find([]),0).map(p=>p.text),['Nada']);
});
