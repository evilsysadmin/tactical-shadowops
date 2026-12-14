import test from 'node:test';import assert from 'node:assert/strict';
import {operativeVisual,fieldOperativeLabel} from '../src/operativeVisual.js';
const agent={name:'Vega',hp:73,maxHp:100,ap:2};const style=operativeVisual(0,true,agent);const focus={immersive:true,selected:true,zoom:1.75,turns:true};
test('close immersive nameplate uses exact available AP and rounded health',()=>{
 assert.equal(fieldOperativeLabel(style,agent,focus),'VEGA · 2 AP · 73%');
 assert.equal(fieldOperativeLabel(style,{...agent,ap:0},focus),'VEGA · 0 AP · 73%');
 assert.equal(fieldOperativeLabel(style,{...agent,hp:3,maxHp:7},focus),'VEGA · 2 AP · 43%');
});
test('normal, group selection and overview retain concise original label',()=>{
 for(const flags of [{immersive:false},{selected:false},{zoom:1.25}])assert.equal(fieldOperativeLabel(style,agent,{...focus,...flags}),style.label);
});
test('downed operatives preserve status and realtime does not invent AP',()=>{
 const down={...agent,downed:true};const s=operativeVisual(0,true,down);assert.equal(fieldOperativeLabel(s,down,focus),'VEGA · ABATIDO');
 assert.equal(fieldOperativeLabel(style,agent,{...focus,turns:false}),'VEGA · 73%');
});
