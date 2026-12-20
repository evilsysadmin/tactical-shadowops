import test from 'node:test';
import assert from 'node:assert/strict';
import {statusSegments,detectionStatus} from '../src/hud.js';

const state=(extra={})=>({agents:[{hp:100,exposure:.42}],guards:[],...extra});
const join=segs=>segs.map(([,t])=>t).join(' | ');

test('status segments read exactly like the old plain status line',()=>{
 for(const s of [state(),state({compromised:true}),state({lockdown:true}),state({guards:[{hp:100,mode:'combat'}]})]){
  const segs=statusSegments({message:'Vega en posición.',phase:'TURNO 2 · ESCUADRA',seconds:14,state:s});
  assert.equal(join(segs),'Vega en posición. | TURNO 2 · ESCUADRA | 14 s | '+detectionStatus(s));
 }
});

test('status segments tag each piece and add an alert only when there is one',()=>{
 assert.deepEqual(statusSegments({message:'m',phase:'p',seconds:0,state:state()}).map(([k])=>k),['message','phase','time','detection']);
 const alerted=statusSegments({message:'m',phase:'p',seconds:0,state:state({lockdown:true})});
 assert.deepEqual(alerted.at(-1),['alert','ALARMA GENERAL']);
 assert.equal(alerted.find(([k])=>k==='detection')[1],'Detección 42%');
});
