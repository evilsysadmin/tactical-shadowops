import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionWords,handlingWords,reachWords,roundsWords} from '../src/weaponSketch.js';
test('the weapon note never praises a worn gun',()=>{
 assert.equal(conditionWords(98),'Impecable');assert.equal(conditionWords(66),'Con uso');assert.equal(conditionWords(35),'Muy gastada');assert.equal(conditionWords(3),'Chatarra');
});
test('reach, rounds and handling read as words with the right plural',()=>{
 assert.equal(reachWords(.8),'Fina hasta 1 casilla');assert.equal(reachWords(4),'Fina hasta 4 casillas');
 assert.equal(roundsWords(1),'1 bala');assert.equal(roundsWords(8),'8 balas');assert.equal(handlingWords(40),'Torpe');
});
