import test from 'node:test';
import assert from 'node:assert/strict';
import {guardThreatState,dashedArcs} from '../src/guardThreatVisual.js';
import {barkFor,BARKS,STREET_BARKS} from '../src/barks.js';

test('a guard marker reads halt before alert, and nothing when calm or down',()=>{
 assert.equal(guardThreatState({hp:100}),null);
 assert.equal(guardThreatState({hp:100,alerted:true}),'alerted');
 assert.equal(guardThreatState({hp:100,alerted:true,haltWarning:true}),'halt');
 assert.equal(guardThreatState({hp:0,alerted:true}),null);
 assert.equal(guardThreatState(null),null);
});
test('the reach ring is a closed dashed circle',()=>{
 const arcs=dashedArcs(5*48);
 assert.ok(arcs.length>=6);
 assert.ok(arcs.every(([a,b])=>b>a&&b-a<2*Math.PI/arcs.length));
 assert.ok(arcs.at(-1)[1]<=2*Math.PI+1e-9);
 assert.deepEqual(dashedArcs(0),[]);
});
test('a guard giving the halt says it instead of a firing line',()=>{
 assert.ok(BARKS.halt.includes(barkFor('patrol','combat',0,null,{halt:true})));
 assert.ok(STREET_BARKS.halt.includes(barkFor('patrol','combat',1,'thug',{halt:true})));
 assert.ok(BARKS.combat.includes(barkFor('patrol','combat',0,null)));
 assert.ok(BARKS.halt.every(line=>/Alto/.test(line)));
});

import {guardReachLabel} from '../src/guardThreatVisual.js';
test('the reach ring names the visible weapon and its reach',()=>{
 assert.equal(guardReachLabel({inventory:{equipment:[{group:'weapons',id:'torque-38',quantity:1}]}}),'Rossi 68 · óptimo 3,3 cas.');
 assert.equal(guardReachLabel({}),'');
});
