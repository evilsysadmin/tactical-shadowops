import test from 'node:test';
import assert from 'node:assert/strict';
import {builtCell,standingCells} from '../src/standingThings.js';
import {wallSquares} from '../src/raisedView.js';
import {scenarioById} from '../src/scenarios.js';

test('a parked car or a rack is not a wall to the eye, and still is one to the plan',()=>{
 for(const id of ['garage-v1','rail-yard-v1','black-envelope']){
  const sim=scenarioById(id).make({mode:'turns'}),things=standingCells(sim),cell=builtCell(sim),walls=new Set(wallSquares(sim).map(w=>w.x+','+w.y));assert.ok(things.size>0,id);
  for(const k of things){const [x,y]=k.split(',').map(Number);assert.equal(sim.cell(x,y),'#',id+' '+k);assert.notEqual(cell(x,y),'#');assert.ok(!walls.has(k),id+' '+k);}
  assert.ok(walls.size>10);assert.equal(cell(0,0),sim.cell(0,0));
 }
});
test('a place without such things is read as it is',()=>{
 const sim={cell:()=>'#'};assert.equal(builtCell(sim),sim.cell);assert.equal(standingCells(null).size,0);
});
