import test from 'node:test';
import assert from 'node:assert/strict';
import {makeActionFeedback} from '../src/actionFeedback.js';
test('feedback is independent per actor and expires on presentation clock',()=>{const f=makeActionFeedback(),a={hp:100},b={hp:90};assert.equal(f.sample(a,0),null);assert.ok(f.start(a,'reload',1));assert.equal(f.sample(b,1),null);assert.equal(f.sample(a,1).kind,'reload');assert.ok(f.sample(a,1.4).rise>0);assert.equal(f.sample(a,1.4,true).rise,0);assert.equal(f.sample(a,1.9),null);});
test('invalid actions do not start feedback and death clears visual effect',()=>{const f=makeActionFeedback(),a={hp:50};assert.equal(f.start(a,'unknown',0),false);assert.ok(f.start(a,'heal',0));assert.ok(f.start(a,'equip',.1));assert.equal(f.sample(a,.2).kind,'equip');a.hp=0;assert.equal(f.sample(a,.2),null);assert.equal(f.start(a,'reload',.2),false);});
