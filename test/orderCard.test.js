import test from 'node:test';
import assert from 'node:assert/strict';
import {orderRows,orderParts,placeCard} from '../src/orderCard.js';
const ids=l=>l.map(b=>b.mode??b.action);
test('over a rival every way to attack is a row, even the blocked ones, and the rest waits below',()=>{
 const {rows,extra}=orderRows([{action:'intimidate',ok:true},{action:'reload',ok:false},{mode:'aim',ok:true},{mode:'single',ok:true},{mode:'burst',ok:false},{action:'takedown',ok:false},{action:'smoke',ok:true}],{fight:true});
 assert.deepEqual(ids(rows),['single','burst','aim','takedown','intimidate']);assert.deepEqual(ids(extra),['reload','smoke']);
});
test('on the ground only what can be done now takes a row',()=>{
 const {rows,extra}=orderRows([{action:'suppress',ok:false},{action:'move',ok:true},{action:'search',ok:true},{action:'cover-me',ok:true},{action:'hold',ok:true}]);
 assert.deepEqual(ids(rows),['search','move','cover-me']);assert.deepEqual(ids(extra),['suppress','hold']);
});
test('the cost leaves the sentence for its own column',()=>{
 assert.deepEqual(orderParts('Se acerca · 4 AP · sin herirlo'),{ap:'4 AP',note:'Se acerca · sin herirlo'});assert.deepEqual(orderParts('Cargador lleno'),{ap:null,note:'Cargador lleno'});
});
test('the card opens beside the target and always inside the window',()=>{
 const view={w:1340,h:655},size={w:372,h:420};
 for(const x of [0,300,700,1339])for(const y of [0,300,654]){const p=placeCard({x,y},size,view);assert.ok(p.left>=8&&p.left+372<=1332&&p.top>=8&&p.top+420<=647,[x,y]+'');}
 assert.ok(placeCard({x:300,y:300},size,view).left>300);assert.ok(placeCard({x:1200,y:300},size,view).left+372<1200);
});
test('going through a drawer is a row of its own, with what each way costs',async()=>{
 const {orderRows}=await import('../src/orderCard.js'),{ORDER_SHORT}=await import('../src/mobileRadial.js');
 const list=['move','rummage-tidy','rummage'].map(action=>({action,ok:true}));assert.deepEqual(orderRows(list).rows.map(r=>r.action),['rummage','rummage-tidy','move']);assert.ok(ORDER_SHORT.rummage.length<12&&ORDER_SHORT['rummage-tidy'].length<12);
});
