import test from 'node:test';
import assert from 'node:assert/strict';
import {newsLine,NEWS_LENGTH} from '../src/turnNews.js';
const log=(...m)=>m.map(msg=>({msg}));

test('when the turn comes back what happened is told, not whose turn it is',()=>{
 assert.equal(newsLine(log('Fase enemiga.','Un vigilante ve humo.','Turno 3: AP restaurados.','Turno de Vega y Echo.')),'Un vigilante ve humo.');
 assert.equal(newsLine(log('Fase enemiga.','Turno 3: se actúa por velocidad.')),'');assert.equal(newsLine([]),'');assert.equal(newsLine(null),'');
});
test('two short things in the order they happened, or the last one alone',()=>{
 assert.equal(newsLine(log('Uno.','Dos.','Tres.')),'Dos. Tres.');assert.equal(newsLine(log('Uno.','Uno.')),'Uno.');
 const long='x'.repeat(NEWS_LENGTH-2);assert.equal(newsLine(log(long,'Dos.')),'Dos.');
});
test('nothing from before the turn was handed over is told again',()=>{
 assert.equal(newsLine(log('Vega: disparo.','Fase enemiga.'),1),'');assert.equal(newsLine(log('a'),9),'');
});
