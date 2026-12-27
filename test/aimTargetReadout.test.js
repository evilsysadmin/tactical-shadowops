import test from 'node:test';
import assert from 'node:assert/strict';
import {aimTargetReadout,aimEffectReadout,aimOutcomeBreakdown} from '../src/aimTargetReadout.js';
const plan={ok:true,hp:100,distance:3,cover:'none',normalDamage:50,criticalDamage:75};
test('target status is based on the visible target quote',()=>{
 assert.equal(aimTargetReadout(plan),'100 HP · A 3 casillas · Sin cobertura');
 assert.equal(aimTargetReadout({...plan,cover:'partial'},true),'100 HP · A 3 casillas · Cobertura parcial · Desestabilizado esta fase');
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

test('exclusive displayed outcomes total 100 and critical is unconditional',()=>{
 const p={...plan,hitChance:60,criticalChance:25};
 assert.deepEqual(aimOutcomeBreakdown(p),{miss:40,normal:45,critical:15});
 for(let hit=0;hit<=100;hit++)for(let crit=0;crit<=100;crit++){
  const o=aimOutcomeBreakdown({...p,hitChance:hit,criticalChance:crit});
  assert.equal(o.miss+o.normal+o.critical,100);
  assert.ok(o.normal>=0&&o.critical>=0&&o.critical<=hit);
 }
 assert.equal(aimOutcomeBreakdown(p,{unknown:true}),null);
 assert.equal(aimOutcomeBreakdown({...p,ok:false}),null);
 assert.equal(aimOutcomeBreakdown({...p,hitChance:NaN}),null);
});
