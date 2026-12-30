import test from 'node:test';
import assert from 'node:assert/strict';
import {readoutSegments,READOUT_SEPARATOR} from '../src/moveReadout.js';

const sample='6 AP · 8 casillas · Abrir puerta +1 AP · 0 AP restantes · Pasos audibles a 2,6 u · Avance parcial · Destino completo: 8 AP · Confirma con otro clic/toque · Destino bajo 1 cámara ahora · Amenazas observadas: ninguna';

test('readout segments rejoin to exactly the original text',()=>{
 for(const text of [sample,'Ruta no disponible','Ruta bloqueada · Vigilante en la ruta','4 AP · 3 casillas · 2 AP restantes · Silencioso · Bajo un foco: agachado se te ve como de pie · Amenazas observadas: 1 sin protección']){
  assert.equal(readoutSegments(text).map(([,t])=>t).join(READOUT_SEPARATOR),text);
 }
 assert.deepEqual(readoutSegments(''),[]);
});

test('each piece of the readout gets its role',()=>{
 assert.deepEqual(readoutSegments(sample).map(([k])=>k),['cost','distance','action','remaining','noise','partial','partial','hint','danger','safe']);
 assert.deepEqual(readoutSegments('4 AP · 3 casillas · 2 AP restantes · Silencioso · Amenazas observadas: 1 sin protección').map(([k])=>k),['cost','distance','remaining','quiet','danger']);
 assert.deepEqual(readoutSegments('6 AP · 9 casillas · AP insuficientes').map(([k])=>k),['cost','distance','bad']);
});

test('tap and click confirmation prompts are routine hints',()=>{
 for(const prefix of ['Toca','Haz clic'])assert.deepEqual(readoutSegments('2 AP · '+prefix+' de nuevo para confirmar').map(([kind])=>kind),['cost','hint']);
});
