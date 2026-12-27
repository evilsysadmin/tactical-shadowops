import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCESSORIES,ACCESSORY_NOTES,accessoryEffects} from '../src/accessoryCatalog.js';
test('every accessory explains itself with its own numbers',()=>{
 for(const a of ACCESSORIES){assert.ok(ACCESSORY_NOTES[a.id]);assert.ok(accessoryEffects(a.id).some(e=>e.good)&&accessoryEffects(a.id).some(e=>!e.good),a.id);}
 assert.deepEqual(accessoryEffects('suppressor'),[{text:'Ruido −75 %',good:true},{text:'Daño −45 %',good:false}]);
 assert.deepEqual(accessoryEffects('extended-mag').map(e=>e.text),['Cartuchos +40 %','Recargar +1 AP']);assert.deepEqual(accessoryEffects('nope'),[]);
});
