import test from 'node:test';
import assert from 'node:assert/strict';
import {squadStock} from '../src/squadStockView.js';

test('shared stock lists owned models exactly once and only positive valid lots',()=>{
 const groups=squadStock({ownedWeapons:['mp5','mp5','unknown'],ownedAccessories:['optic','optic','unknown'],ammoStock:{'magnum-select':3,'norinco-standard':0,'norinco-surplus':-1,unknown:8}});
 assert.deepEqual(groups.map(g=>g.id),['weapons','accessories','ammo']);
 assert.deepEqual(groups[0].items.map(i=>i.id).sort(),['kyonshang','mp5']);
 assert.deepEqual(groups[1].items.map(i=>i.id),['optic']);
 assert.deepEqual(groups[2].items.map(i=>[i.id,i.quantity]),[['magnum-select',3]]);
 assert.equal(groups[0].items.find(i=>i.id==='kyonshang').quantity,2);
 assert.equal(Object.hasOwn(groups[0].items.find(i=>i.id==='mp5'),'quantity'),false);
});
test('fresh and legacy wallets expose exactly two basic starter pistols',()=>{
 const groups=squadStock(null);
 assert.deepEqual(groups[0].items.map(i=>i.id),['kyonshang']);
 assert.equal(groups[0].items[0].quantity,2);assert.equal(groups[0].items[0].unit,'unidades');
 assert.deepEqual(groups[1].items,[]);assert.deepEqual(groups[2].items,[]);
});

test('stock assignment labels reflect actual deployment choices without duplicating models',()=>{
 const wallet={ownedWeapons:['mp5','usp'],ownedAccessories:['optic','extended-mag'],ammoStock:{'magnum-select':2}};
 const choices={Vega:{primary:'mp5',secondary:'usp',primaryAccessory:'optic'},Echo:{primary:'mp5',primaryAccessory:'optic'},Unknown:{primary:'kyonshang'}};
 const groups=squadStock(wallet,choices);
 assert.equal(groups[0].items.find(i=>i.id==='mp5').detail,'Asignado a Vega y Echo');
 assert.equal(groups[0].items.find(i=>i.id==='usp').detail,'Asignado a Vega');
 assert.equal(groups[0].items.find(i=>i.id==='kyonshang').detail,'Dotación básica de la escuadra');
 assert.equal(groups[1].items.find(i=>i.id==='optic').detail,'Asignado a Vega y Echo');
 assert.equal(groups[1].items.find(i=>i.id==='extended-mag').detail,'Modelo desbloqueado');
 assert.equal(groups[2].items[0].quantity,2);
 assert.equal(groups[0].items.filter(i=>i.id==='mp5').length,1);
});

test('assigning starter pistols to both operatives does not create additional stock',()=>{
 const groups=squadStock(null,{Vega:{primary:'kyonshang'},Echo:{primary:'kyonshang'}});
 assert.equal(groups[0].items[0].quantity,2);assert.equal(groups[0].items[0].detail,'Asignado a Vega y Echo');
});
