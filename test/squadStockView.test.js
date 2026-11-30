import test from 'node:test';
import assert from 'node:assert/strict';
import {squadStock} from '../src/squadStockView.js';

test('shared stock lists owned models exactly once and only positive valid lots',()=>{
 const groups=squadStock({ownedWeapons:['mp5','mp5','unknown'],ownedAccessories:['optic','optic','unknown'],ammoStock:{'magnum-select':3,'norinco-standard':0,'norinco-surplus':-1,unknown:8}});
 assert.deepEqual(groups.map(g=>g.id),['weapons','accessories','ammo']);
 assert.deepEqual(groups[0].items.map(i=>i.id).sort(),['kyonshang','mp5']);
 assert.deepEqual(groups[1].items.map(i=>i.id),['optic']);
 assert.deepEqual(groups[2].items.map(i=>[i.id,i.quantity]),[['magnum-select',3]]);
 assert.equal(groups[0].items.some(i=>Object.hasOwn(i,'quantity')),false);
});
test('legacy wallet exposes starter equipment without invented quantities',()=>{
 const groups=squadStock(null);
 assert.deepEqual(groups[0].items.map(i=>i.id),['kyonshang']);
 assert.deepEqual(groups[1].items,[]);assert.deepEqual(groups[2].items,[]);
});
