import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {armoryAmmo,armoryOrder} from '../src/armoryAmmo.js';
import {unarmedOperatives} from '../src/deploymentRounds.js';
import {unarmedWarning} from '../src/unarmedDialog.js';
import {weaponDefinition} from '../src/loadout.js';
const w=weaponDefinition;
test('every weapon says what the warehouse holds for it',()=>{
 const gun=w('p226'),load=gun.capacity+gun.initialReserve;
 assert.deepEqual([armoryAmmo(gun,{}).state,armoryAmmo(gun,{'9mm-standard':load-1}).state,armoryAmmo(gun,{'9mm-standard':load}).state],['empty','low','ok']);
 assert.equal(armoryAmmo(gun,{'9mm-standard':10,'9mm-surplus':5,'25acp-standard':90}).rounds,15,'only its own caliber, every quality');
 assert.match(armoryAmmo(gun,{}).note,/Sin munición/);assert.match(armoryAmmo(gun,{'9mm-standard':3}).note,/3 de/);
 assert.equal(armoryAmmo(gun,{'9mm-standard':3},{scarceResources:true}).rounds,3);
});
test('the assigned weapon leads, then those that can be fired',()=>{
 const items=['p226','torque-38','kyonshang'].map(w);
 assert.deepEqual(armoryOrder(items,{'25acp-standard':20},'torque-38').map(i=>i.id),['torque-38','kyonshang','p226']);
 assert.deepEqual(items.map(i=>i.id),['p226','torque-38','kyonshang'],'the catalogue is not reordered');
});
test('an unanalysed weapon hides its caliber and the style sheet is loaded',()=>{
 assert.match(readFileSync(new URL('../src/armoryView.js',import.meta.url),'utf8'),/if\(masked\)\{line\.dataset\.state='unknown'/);
 assert.match(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/armoryRack\.css/);
});
test('the briefing names who would leave without a single round',()=>{
 const needs=[{name:'Vega'},{name:'Echo'},{name:'Echo'}];
 assert.deepEqual(unarmedOperatives(needs,[0,0,5]),['Vega']);assert.deepEqual(unarmedOperatives(needs,[1,0,0]),['Echo']);assert.deepEqual(unarmedOperatives([],[]),[]);
});
test('the deploy warning speaks of one or both operatives',()=>{
 assert.match(unarmedWarning(['Vega']).text,/^Vega sale sin una sola bala: no podrá/);assert.match(unarmedWarning(['Vega','Echo']).text,/^Vega y Echo salen .*podrán/);
});
