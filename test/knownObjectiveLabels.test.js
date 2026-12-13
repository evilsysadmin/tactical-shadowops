import test from 'node:test';import assert from 'node:assert/strict';
import {knownObjectiveLabels} from '../src/sceneryFx.js';
const mission=()=>({objective:{x:4,y:3},exit:{x:1,y:2},level:{requiresIntel:true},state:{phase:'active',carrier:null,rescueOnly:false,intel:{x:9,y:8,collected:false},guards:[{x:7,y:6}]}});
test('labels expose only fixed briefing points, not hidden intel or guards',()=>{
 const s=mission();assert.deepEqual(knownObjectiveLabels(s).map(({id,x,y})=>({id,x,y})),[{id:'objective',x:4,y:3},{id:'exit',x:1,y:2}]);
});
test('objective disappears on pickup; extraction readiness uses real intel requirements',()=>{
 const s=mission();s.state.carrier=0;assert.deepEqual(knownObjectiveLabels(s).map(p=>p.label),['EXTRACCIÓN']);s.state.intel.collected=true;assert.deepEqual(knownObjectiveLabels(s).map(p=>p.label),['EXTRACCIÓN LISTA']);s.state.phase='won';assert.deepEqual(knownObjectiveLabels(s),[]);
});
test('rescue label is the briefing last-known location, never live hidden position',()=>{
 const s=mission();s.state.rescueOnly=true;s.state.rescue={x:11,y:7,released:false,hp:100,leader:null};assert.deepEqual(knownObjectiveLabels(s)[0],{id:'objective',x:4,y:3,label:'ÚLTIMA UBICACIÓN',color:'#f0c46c'});s.state.rescue.released=true;assert.equal(knownObjectiveLabels(s).length,1);s.state.rescue.leader=0;assert.equal(knownObjectiveLabels(s)[0].label,'EXTRACCIÓN LISTA');
});
