import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/loadout.js';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {accessorySlotStats} from '../src/accessoryLoadout.js';
import {inventorySlotStats,renderInventorySlotStats} from '../src/inventorySlotStats.js';
test('slot comparisons use only actual fictional simulation values',()=>{
 for(const weapon of ARMORY)for(const accessory of [null,...ACCESSORIES.map(a=>a.id)]){
  const slot={weapon:weapon.id,accessory},stats=accessorySlotStats(slot),rows=inventorySlotStats(slot);
  assert.deepEqual(rows.map(r=>r.value),[stats.damage,Number(stats.range.toFixed(2)),stats.capacity]);
  assert.deepEqual(rows.map(r=>r.delta),[stats.damage-weapon.damage,Number((stats.range-weapon.range).toFixed(2)),stats.capacity-weapon.capacity]);
 }
 assert.deepEqual(inventorySlotStats({weapon:null}),[]);
 assert.deepEqual(inventorySlotStats({weapon:'unknown'}),[]);
});
test('slot stats reuse their DOM and clear on empty slot',()=>{
 const make=()=>({children:[],dataset:{},setAttribute(){},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}});
 const info=make(),card={querySelector:()=>info,ownerDocument:{createElement:make}};
 renderInventorySlotStats(card,{weapon:'service'});const node=info.children[0],row=node.children[0];
 renderInventorySlotStats(card,{weapon:'service',magazine:1});assert.equal(node.children[0],row);
 renderInventorySlotStats(card,{weapon:'service',accessory:'optic'});assert.notEqual(node.children[0],row);
 renderInventorySlotStats(card,{weapon:null});assert.equal(node.hidden,true);assert.equal(node.children.length,0);assert.equal(info.children.length,1);
});
