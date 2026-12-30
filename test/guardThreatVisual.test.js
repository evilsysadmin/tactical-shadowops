import test from 'node:test';
import assert from 'node:assert/strict';
import {guardThreatState} from '../src/guardThreatVisual.js';
import {barkFor,BARKS,STREET_BARKS} from '../src/barks.js';

test('a guard marker reads halt before alert, and nothing when calm or down',()=>{
 assert.equal(guardThreatState({hp:100}),null);
 assert.equal(guardThreatState({hp:100,alerted:true}),'alerted');
 assert.equal(guardThreatState({hp:100,alerted:true,haltWarning:true}),'halt');
 assert.equal(guardThreatState({hp:0,alerted:true}),null);
 assert.equal(guardThreatState(null),null);
});
test('a guard giving the halt says it instead of a firing line',()=>{
 assert.ok(BARKS.halt.includes(barkFor('patrol','combat',0,null,{halt:true})));
 assert.ok(STREET_BARKS.halt.includes(barkFor('patrol','combat',1,'thug',{halt:true})));
 assert.ok(BARKS.combat.includes(barkFor('patrol','combat',0,null)));
 assert.ok(BARKS.halt.every(line=>/Alto/.test(line)));
});

import {guardLook} from '../src/guardThreatVisual.js';
test('from afar only the kind of gun is seen; the model needs arm\'s reach, and the range is never shown',()=>{
 const g={inventory:{equipment:[{group:'weapons',id:'torque-38',quantity:1}]}};
 assert.equal(guardLook(g,6),'Pistola');assert.equal(guardLook(g),'Pistola');assert.equal(guardLook(g,1.2),'Rossi 68');assert.equal(guardLook({},1),'');
});
