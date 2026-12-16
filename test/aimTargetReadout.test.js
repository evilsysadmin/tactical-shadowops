import test from 'node:test';
import assert from 'node:assert/strict';
import {aimTargetReadout,aimEffectReadout} from '../src/aimTargetReadout.js';
const plan={ok:true,hp:100,distance:3,cover:'none',normalDamage:50,criticalDamage:75};
test('target status is based on the visible target quote',()=>{
 assert.equal(aimTargetReadout(plan),'100 HP · 3.0 u · Sin cobertura');
 assert.equal(aimTargetReadout({...plan,cover:'partial'},true),'100 HP · 3.0 u · Cobertura parcial · Desestabilizado esta fase');
 assert.equal(aimTargetReadout(null),'Objetivo no disponible');
});
test('effect preview distinguishes nonstacking, lethal outcomes and hidden weapon values',()=>{
 assert.match(aimEffectReadout(plan),/Crítico no letal/);
 assert.match(aimEffectReadout(plan,{disrupted:true}),/no se acumula/);
 assert.equal(aimEffectReadout({...plan,hp:50}),'Un acierto neutralizaría al objetivo.');
 assert.equal(aimEffectReadout({...plan,hp:60}),'Un crítico neutralizaría al objetivo.');
 assert.match(aimEffectReadout({...plan,hp:50},{unknown:true}),/Crítico no letal/);
 assert.equal(aimEffectReadout({...plan,ok:false}),'');
});
