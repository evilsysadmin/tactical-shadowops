import test from 'node:test';
import assert from 'node:assert/strict';
import {DIFFICULTY_MODIFIERS,difficultyModifiers,canonicalDifficulty,hasDifficultyModifier,toggleDifficultyModifier,modifierRecordSuffix,modifierLabel} from '../src/difficultyModifiers.js';
const ids=DIFFICULTY_MODIFIERS.map(m=>m.id);
test('all eight difficulty combinations have distinct canonical save and record keys',()=>{
 const canonical=new Set(),suffixes=new Set();
 for(let mask=0;mask<8;mask++){
  const selected=ids.filter((_,i)=>mask&(1<<i)),value=selected.join(',')||'standard';
  canonical.add(canonicalDifficulty(value));suffixes.add(modifierRecordSuffix(value));
  assert.deepEqual(difficultyModifiers(value),selected);
  assert.equal(canonicalDifficulty([...selected].reverse().join(',')),canonicalDifficulty(value));
  assert.equal(modifierRecordSuffix([...selected].reverse().join(',')),modifierRecordSuffix(value));
  for(const id of ids)assert.equal(hasDifficultyModifier(value,id),selected.includes(id));
 }
 assert.equal(canonical.size,8);assert.equal(suffixes.size,8);
 assert.equal(modifierRecordSuffix('standard'),'');assert.equal(modifierRecordSuffix('high-alert'),'.alert');
 assert.equal(modifierRecordSuffix('scarce-resources'),'.scarce');assert.equal(modifierRecordSuffix('timed-extraction'),'.timed');
});
test('toggles preserve existing modifiers, remove duplicates and safely normalize invalid saves',()=>{
 let value='standard';
 for(const id of [...ids].reverse())value=toggleDifficultyModifier(value,id,true);
 assert.equal(value,ids.join(','));
 assert.equal(toggleDifficultyModifier(value,ids[0],true),value);
 assert.equal(toggleDifficultyModifier(value,ids[1],false),'high-alert,timed-extraction');
 assert.equal(toggleDifficultyModifier('high-alert','high-alert',false),'standard');
 assert.equal(canonicalDifficulty('high-alert,high-alert'),'high-alert');
 for(const bad of [null,undefined,{},'unknown','high-alert,unknown','high-alert,','standard,high-alert'])assert.equal(canonicalDifficulty(bad),'standard');
 assert.equal(toggleDifficultyModifier(value,'unknown',true),value);
 assert.equal(modifierLabel(value),'Alerta elevada + Recursos escasos + Extracción contrarreloj');
});
