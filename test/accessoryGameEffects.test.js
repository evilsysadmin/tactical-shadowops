import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCESSORIES} from '../src/accessoryCatalog.js';
import {accessoryGameEffects,accessoryGameEffectLabel,createAccessoryEffectNote} from '../src/accessoryGameEffects.js';
test('every implemented accessory exposes only changed fictional stats',()=>{
 for(const a of ACCESSORIES){
  const effects=accessoryGameEffects(a.id);
  assert.ok(effects.length>0);
  assert.ok(effects.every(e=>e.value!=='0 %'));
 }
 assert.deepEqual(accessoryGameEffects('suppressor'),[{label:'Daño',value:'-45 %'},{label:'Ruido',value:'-60 %'}]);
 assert.deepEqual(accessoryGameEffects('optic'),[{label:'Daño',value:'-15 %'},{label:'Alcance',value:'+25 %'}]);
 assert.deepEqual(accessoryGameEffects('extended-mag'),[{label:'Capacidad nominal',value:'+40 %'},{label:'Coste de recarga por turnos',value:'−1 AP'}]);
 assert.equal(accessoryGameEffectLabel(null),'');
 assert.equal(createAccessoryEffectNote('unknown',{}),null);
});
test('effect note is explicitly game-only and does not change catalog',()=>{
 const before=JSON.stringify(ACCESSORIES);
 const doc={createElement:()=>({})};
 const note=createAccessoryEffectNote('optic',doc);
 assert.match(note.textContent,/^Efectos de juego:/);
 assert.equal(JSON.stringify(ACCESSORIES),before);
});
