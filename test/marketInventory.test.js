import test from 'node:test';
import assert from 'node:assert/strict';
import {marketInventory,marketCreditShortfall} from '../src/marketInventory.js';
import {ARMORY} from '../src/loadout.js';
const ids=items=>items.map(w=>w.id);
test('market filters preserve category and distinguish owned from affordable items',()=>{
 const wallet={balance:1000,ownedWeapons:['kyonshang']};
 assert.deepEqual(ids(marketInventory(wallet,'pistols','owned')),['kyonshang']);
 assert.deepEqual(marketInventory(wallet,'smgs','owned'),[]);
 assert.equal(marketInventory(wallet,'smgs','affordable').length,4);
 assert.equal(marketInventory(wallet,'pistols','affordable').length,5);
 assert.deepEqual(marketInventory(wallet,'pistols'),ARMORY.filter(w=>w.category==='pistols'));
 assert.deepEqual(marketInventory(wallet,'invalid'),[]);
});
test('affordability follows live wallet without modifying its state',()=>{
 const wallet={balance:200,ownedWeapons:['kyonshang','glock17']},before=JSON.stringify(wallet);
 assert.deepEqual(ids(marketInventory(wallet,'pistols','affordable')),['sidearm']);
 assert.deepEqual(marketInventory({...wallet,balance:0},'pistols','affordable'),[]);
 assert.deepEqual(marketInventory({...wallet,balance:NaN},'pistols','affordable'),[]);
 assert.equal(JSON.stringify(wallet),before);
});

test('credit shortfall is shown only for insufficient funds',()=>{
 assert.equal(marketCreditShortfall({reason:'funds',price:500,balance:100}),400);
 assert.equal(marketCreditShortfall({reason:'funds',price:150,balance:100}),50);
 for(const plan of [null,{reason:'owned',price:500,balance:100},{reason:null,price:500,balance:500},{reason:'funds',price:100,balance:100},{reason:'funds',price:500,balance:NaN}])assert.equal(marketCreditShortfall(plan),null);
});
