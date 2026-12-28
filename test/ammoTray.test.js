import test from 'node:test';
import assert from 'node:assert/strict';
import {ejectRound,addRound,addSpare,sparesOf,roundScale} from '../src/magazineLoaderView.js';
const need={magazine:3,reserve:3},load={magazine:['surplus','premium','surplus'],reserve:{surplus:3}};
test('any round comes out of the magazine and the rest keep their order',()=>{
 assert.deepEqual(ejectRound(load,1).magazine,['surplus','surplus']);assert.deepEqual(load.magazine.length,3,'the old load is untouched');
});
test('one more round goes on top; a full magazine gives up its next one',()=>{
 assert.deepEqual(addRound(load,'standard',{standard:1},need).magazine,['standard','premium','surplus']);
 assert.deepEqual(addRound(ejectRound(load,0),'standard',{standard:1},need).magazine,['standard','premium','surplus']);
 assert.equal(addRound(load,'standard',{standard:0},need),load);
});
test('spares never hold more than they fit nor rounds that are not there',()=>{
 assert.deepEqual(addSpare(load,'standard',{standard:5},need).reserve,{surplus:2,standard:1});
 assert.deepEqual(sparesOf(load,'standard',{standard:2},need).reserve,{standard:2,surplus:1});assert.deepEqual(sparesOf(load,'standard',{standard:9},need).reserve,{standard:3});
 assert.equal(addSpare({magazine:[],reserve:{}},'standard',{standard:2},{magazine:3,reserve:0}).reserve.standard,undefined);
});
test('a short magazine is drawn larger than a long one',()=>{assert.ok(roundScale([23.5,8.1],7)>roundScale([30,10.3],20));assert.ok(roundScale([30,10.3],20)>=.55);});
