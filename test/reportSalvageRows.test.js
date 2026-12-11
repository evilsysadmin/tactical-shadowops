import test from 'node:test';
import assert from 'node:assert/strict';
import {collectedSalvageRows,collectedSalvageDisplay} from '../src/missionSalvage.js';
const stateWith=(items)=>({guards:[{hp:0,searched:true,salvageRecovered:true,recoveredObjects:items.map((item,i)=>({uid:'test:'+i,owner:'vega',...item}))}]});

test('extraction art reveals only explicitly readable weapon models',()=>{
 const state=stateWith([
  {group:'weapons',id:'mp5',markingVisibility:'full'},
  {group:'weapons',id:'mp5',markingVisibility:'none'},
  {group:'weapons',id:'glock17',markingVisibility:'none'},
  {group:'weapons',id:'mp5',markingVisibility:'brand'},
  {group:'weapons',id:'mp7'}
 ]);
 const rows=collectedSalvageRows(state);
 assert.equal(rows.find(r=>r.artId==='mp5').quantity,1);
 assert.deepEqual(rows.find(r=>r.name==='Arma sin identificar'),{name:'Arma sin identificar',quantity:2,group:'weapons',artId:null});
 assert.equal(rows.find(r=>r.name.includes('Modelo desconocido')).artId,null);
 assert.equal(rows.find(r=>r.name.includes('MP7')).artId,null);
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
