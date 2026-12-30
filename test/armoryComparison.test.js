import {concealmentOf} from '../src/concealment.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {armoryComparison} from '../src/armoryView.js';
import {ARMORY,weaponDefinition} from '../src/loadout.js';
test('comparison displays exact game stat differences against the assigned slot',()=>{const a=weaponDefinition('mp5'),b=weaponDefinition('service'),rows=armoryComparison(a,b);assert.equal(rows.length,7);assert.equal(rows.find(r=>r.key==='concealment').delta,concealmentOf(a.id)-concealmentOf(b.id));for(const r of rows.filter(r=>r.key!=='concealment')){assert.equal(r.value,a[r.key]);assert.equal(r.delta,a[r.key]-b[r.key]);assert.ok(r.max>=r.value);assert.equal(r.max,Math.max(...ARMORY.map(w=>w[r.key])));}assert.ok(armoryComparison(b,b).every(r=>r.delta===0));});

test('empty comparison slot displays no fictional baseline delta',()=>{assert.ok(armoryComparison(weaponDefinition('mp5'),null).every(r=>r.delta===null));});
