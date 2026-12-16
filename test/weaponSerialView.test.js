import test from 'node:test';
import assert from 'node:assert/strict';
import {serialOptionLabel} from '../src/weaponSerialView.js';
test('serial selector displays condition and special edition only when identified',()=>{
 const unit={serial:52,condition:92,edition:{id:'selecta',sourceRun:12}};
 assert.equal(serialOptionLabel({...unit,identified:true}),'Unidad #52 · 92/100 · Serie Selecta');
 assert.equal(serialOptionLabel({...unit,identified:false}),'Unidad #52 · Pendiente de análisis');
 assert.equal(serialOptionLabel({serial:37,condition:64,identified:true}),'Unidad #37 · 64/100');
});
