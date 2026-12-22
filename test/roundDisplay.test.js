import test from 'node:test';
import assert from 'node:assert/strict';
import {nextRound,magazineOrder} from '../src/roundDisplay.js';
test('the field shows the round that fires next and the order of the rest',()=>{
 const slot={magazine:3,reserve:0,magazineRounds:['hollow','standard','surplus']};
 assert.equal(nextRound(slot).short,'Expansiva');assert.equal(nextRound(slot).abbr,'EXP');assert.match(nextRound(slot).note,/daño/);
 assert.equal(magazineOrder(slot),'Expansiva › Servicio › Excedente');
 assert.equal(magazineOrder({magazine:12,magazineRounds:Array(12).fill('premium')},2),'Premium › Premium …');
});
test('weapons without a record, or empty, show nothing',()=>{
 assert.equal(nextRound({magazine:5,reserve:3}),null);assert.equal(magazineOrder({magazine:5}),'');
 assert.equal(nextRound({magazine:0,reserve:3,magazineRounds:[]}),null);
});
