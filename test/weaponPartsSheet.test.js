import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponPartsSheet} from '../src/weaponPartsSheet.js';
import {weaponPatina} from '../src/weaponPatinaProfile.js';

const graphiteSerial=Array.from({length:200},(_,i)=>i+1).find(s=>weaponPatina(s).grip==='graphite');
const oliveSerial=Array.from({length:200},(_,i)=>i+1).find(s=>weaponPatina(s).grip==='olive');

test('a factory pistol reads all stock, part by part',()=>{
 const sheet=weaponPartsSheet({serial:graphiteSerial,model:'kyonshang',condition:100});
 assert.equal(sheet.summary,'Todo de serie');assert.equal(sheet.allStock,true);
 assert.deepEqual(sheet.rows.map(r=>r.label),['Gatillo y muelle','Corredera','Cañón','Cachas','Cargador']);
 assert.ok(sheet.rows.every(r=>r.state.startsWith('De serie')));
});
test('traits and swapped grips show on their parts',()=>{
 const sheet=weaponPartsSheet({serial:oliveSerial,model:'kyonshang',condition:60,traits:['tuned-trigger','worn-barrel']});
 const by=Object.fromEntries(sheet.rows.map(r=>[r.part,r]));
 assert.equal(by.trigger.state,'Muelle y gatillo cambiados');assert.equal(by.trigger.good,true);
 assert.equal(by.barrel.good,false);assert.match(by.barrel.effect,/alcance/);
 assert.equal(by.grip.state,'Cambiadas · oliva');assert.equal(by.grip.good,null);
 assert.equal(by.action.state,'De serie');
 assert.equal(sheet.summary,'3 piezas no originales');
});
test('submachine guns list a bolt and a grip instead of slide and grips',()=>{
 const sheet=weaponPartsSheet({serial:graphiteSerial,model:'mp5',condition:100});
 assert.deepEqual(sheet.rows.map(r=>r.label),['Gatillo y muelle','Cerrojo','Cañón','Empuñadura','Cargador']);
 assert.equal(weaponPartsSheet({serial:1,model:'nope'}),null);
});

import {rackQuality,rackDisplayUnits} from '../src/squadStockView.js';
test('rack plaques hint tuned or faulty units without revealing unknown ones',()=>{
 assert.equal(rackQuality([]),null);
 assert.equal(rackQuality(['heavy-trigger']),'faulty');
 assert.equal(rackQuality(['heavy-trigger','fitted-barrel']),'tuned');
});
