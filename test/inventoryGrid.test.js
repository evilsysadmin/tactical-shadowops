import test from 'node:test';
import assert from 'node:assert/strict';
import {containerCells} from '../src/inventoryGrid.js';
test('visual grid projects weapons, accessories, reservations and empty capacity without mutation',()=>{
 const items=[{uid:'optic',load:1},{uid:'weapon',load:4}],zone={id:'backpack',capacity:12,reserved:4};
 const before=JSON.stringify(items),g=containerCells(zone,items);
 assert.equal(g.columns,4);assert.equal(g.cells[0].item.uid,'weapon');assert.equal(g.cells[0].span,4);assert.equal(g.cells[1].item.uid,'optic');assert.equal(g.cells.filter(c=>c.reserved).length,4);assert.equal(g.cells.reduce((n,c)=>n+c.span,0),12);assert.equal(JSON.stringify(items),before);
});
test('vest fits a four-unit object in one row',()=>{
 const g=containerCells({id:'vest',capacity:6,reserved:0},[{uid:'weapon',load:4}]);assert.equal(g.columns,6);assert.equal(g.cells[0].span,4);assert.equal(g.cells.length,3);
});

test('all reserved cells remain visible when reservations fill the last free units',()=>{
 for(const reserved of [1,2,3,4,8,12]){
  const g=containerCells({id:'backpack',capacity:12,reserved},[]);
  assert.equal(g.cells.filter(c=>c.reserved).length,reserved);
  assert.equal(g.cells.reduce((n,c)=>n+c.span,0),12);
 }
 const g=containerCells({id:'backpack',capacity:12,reserved:8},[{uid:'weapon',load:4}]);
 assert.equal(g.cells.filter(c=>c.reserved).length,8);
 assert.equal(g.cells.filter(c=>!c.item&&!c.reserved).length,0);
});
