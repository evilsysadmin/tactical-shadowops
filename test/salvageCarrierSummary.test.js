import test from 'node:test';
import assert from 'node:assert/strict';
import {salvageCarrierSummary} from '../src/salvageCarrierSummary.js';

const agents=[{name:'Echo',serviceId:'a'},{name:'Vega',serviceId:'b'}];
const recovered=(owner,uid,id='sidearm',group='weapons')=>({uid,owner,id,group});
const body=objects=>({hp:0,searched:true,salvageRecovered:true,recoveredObjects:objects});
test('summary counts actual final carriers including fitted loot without revealing model',()=>{
 const state={agents,guards:[body([recovered('a','1'),recovered('b','2'),recovered('b','3','optic','accessories')])],objectiveSalvageRecovered:true};
 assert.deepEqual(salvageCarrierSummary(state),[{name:'Echo',quantity:1},{name:'Vega',quantity:2}]);
 state.guards[0].recoveredObjects[0].owner='b';
 assert.deepEqual(salvageCarrierSummary(state),[{name:'Vega',quantity:3}]);
});
test('does not credit unsearched or living enemies, invalid objects, unknown owners or objective rewards',()=>{
 const state={agents,guards:[{...body([recovered('a','1')]),hp:1},{...body([recovered('a','2')]),searched:false},body([recovered('a','3'),recovered('b','3')]),body([recovered('unknown','4')])],objectiveSalvageRecovered:true};
 assert.deepEqual(salvageCarrierSummary(state),[]);
});
test('legacy ownership is respected and duplicate roster identities are not double counted',()=>{
 const state={agents:[...agents,agents[0]],guards:[{hp:0,searched:true,salvageRecovered:true,recoveredBy:'a',recoveredEquipment:[{group:'weapons',id:'sidearm',quantity:2}]}]};
 assert.deepEqual(salvageCarrierSummary(state),[{name:'Echo',quantity:2}]);
 assert.deepEqual(salvageCarrierSummary(null),[]);
});
