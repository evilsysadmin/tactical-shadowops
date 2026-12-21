import test from 'node:test';
import assert from 'node:assert/strict';
import {collectedSalvageRows,collectedSalvageDisplay} from '../src/missionSalvage.js';
const stateWith=(items)=>({guards:[{hp:0,searched:true,salvageRecovered:true,recoveredObjects:items.map((item,i)=>({uid:'test:'+i,owner:'vega',...item}))}]});

test('extraction rows show each recovered model with its art',()=>{
 const state=stateWith([
  {group:'weapons',id:'mp5',markingVisibility:'full'},
  {group:'weapons',id:'mp5',markingVisibility:'none'},
  {group:'weapons',id:'glock17',markingVisibility:'none'},
  {group:'weapons',id:'mp5',markingVisibility:'brand'},
  {group:'weapons',id:'mp7'}
 ]);
 const rows=collectedSalvageRows(state);
 assert.deepEqual(rows,[{name:'H&K MP5 · Sin analizar',quantity:3,group:'weapons',artId:'mp5'},{name:'GLOCK G17 · Sin analizar',quantity:1,group:'weapons',artId:'glock17'},{name:'H&K MP7 · Sin analizar',quantity:1,group:'weapons',artId:'mp7'}]);
 assert.equal(collectedSalvageDisplay(state),rows.map(r=>r.name+(r.quantity>1?' ×'+r.quantity:'')).join(' · '));
});

test('recovered accessories combine with objective loot and unsearched items are excluded',()=>{
 const state=stateWith([{group:'accessories',id:'optic'}]);
 state.objectiveSalvageRecovered=true;
 assert.deepEqual(collectedSalvageRows(state).map(({quantity,group,artId})=>({quantity,group,artId})),[{quantity:2,group:'accessories',artId:'optic'}]);
 state.guards[0].searched=false;
 assert.equal(collectedSalvageRows(state)[0].quantity,1);
 state.objectiveSalvageRecovered=false;
 assert.deepEqual(collectedSalvageRows(state),[]);
});
