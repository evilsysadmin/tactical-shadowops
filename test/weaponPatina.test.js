import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponPatina,weaponPatinaLabel,weaponPatinaSvg} from '../src/weaponPatina.js';
import {initializeWeaponInstances,wearWeaponInstance,reconcileWeaponInstances} from '../src/weaponInstances.js';
test('standard copies receive stable individual cosmetic profiles',()=>{
 const profiles=Array.from({length:20},(_,i)=>weaponPatina(i+1));
 assert.ok(new Set(profiles.map(p=>JSON.stringify(p))).size>=18);
 assert.ok(new Set(profiles.map(p=>p.grip)).size>=3);
 assert.deepEqual(weaponPatina(7),weaponPatina(JSON.parse(JSON.stringify(7))));
 assert.match(weaponPatinaLabel(7),/Cachas.*marca/);
 assert.equal(weaponPatina(null),null);assert.equal(weaponPatina(-1),null);
 assert.equal(weaponPatina(1.5),null);assert.equal(weaponPatina('1'),null);
});
test('wear, stock changes and serialization do not change cosmetic identity',()=>{
 const counts={service:2},ledger=initializeWeaponInstances(counts).ledger;
 const original=weaponPatina(ledger.items[0].serial);
 const worn=wearWeaponInstance(counts,ledger,1,100,60);
 assert.ok(worn.ok);assert.deepEqual(weaponPatina(worn.ledger.items[0].serial),original);
 const extra=reconcileWeaponInstances(counts,{service:3},worn.ledger);
 assert.ok(extra.ok);assert.deepEqual(weaponPatina(extra.ledger.items[0].serial),original);
 assert.notDeepEqual(weaponPatina(extra.ledger.items[2].serial),original);
});
test('only approved family fallback geometry receives the individual overlay',()=>{
 assert.match(weaponPatinaSvg('pistols',1),/viewBox="0 0 120 64"/);
 assert.notEqual(weaponPatinaSvg('pistols',1),weaponPatinaSvg('pistols',2));
 assert.notEqual(weaponPatinaSvg('pistols',1),weaponPatinaSvg('smgs',1));
 assert.equal(weaponPatinaSvg('unknown',1),null);
 assert.equal(weaponPatinaSvg('pistols',null),null);
});

import {weaponServicePatina} from '../src/weaponPatina.js';
test('recorded usage adds stable historical marks without changing the original appearance',()=>{
 const serial=7,original=weaponPatina(serial);
 assert.deepEqual(weaponServicePatina(serial,24),[]);
 const first=weaponServicePatina(serial,25),later=weaponServicePatina(serial,250);
 assert.equal(first.length,1);assert.equal(later.length,3);
 assert.deepEqual(later.slice(0,1),first);
 assert.equal(weaponServicePatina(serial,Number.MAX_SAFE_INTEGER).length,4);
 assert.deepEqual(weaponPatina(serial),original);
 assert.equal(weaponPatinaSvg('pistols',serial,0),weaponPatinaSvg('pistols',serial,24));
 assert.notEqual(weaponPatinaSvg('pistols',serial,25),weaponPatinaSvg('pistols',serial,0));
 assert.match(weaponPatinaLabel(serial,250),/Pátina de servicio: 3 marcas/);
 assert.equal(weaponPatinaSvg('unknown',serial,500),null);
 assert.deepEqual(weaponServicePatina(serial,NaN),[]);
});
