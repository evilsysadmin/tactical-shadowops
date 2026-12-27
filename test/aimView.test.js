import test from 'node:test';
import assert from 'node:assert/strict';
import {AIM_ZONES} from '../src/aimedShot.js';
import {AIM_SHAPES,aimZoneAt,aimMask,aimHint} from '../src/aimView.js';

test('every point of the figure belongs to one zone or none',()=>{
 assert.deepEqual(Object.keys(AIM_SHAPES).sort(),AIM_ZONES.map(z=>z.id).sort());
 for(const [x,y,zone] of [[50,5,'head'],[50,35,'torso'],[10,40,'arms'],[90,40,'arms'],[50,57,'legs'],[30,90,'legs'],[3,3,null]])assert.equal(aimZoneAt(x,y),zone);
 for(const z of AIM_ZONES)assert.match(aimMask(z.id),/^url\(/);
});
test('the hint says what the shot does, and never invents it for an unknown gun',()=>{
 const plan={ok:true,label:'Cabeza',hp:60,normalDamage:50,criticalDamage:75};
 assert.equal(aimHint(plan).line,'Cabeza · 50 de daño · 60 si es crítico');
 assert.match(aimHint(plan).effect,/crítico neutralizaría/);
 assert.doesNotMatch(aimHint(plan,{unknown:true}).line,/\d/);
 assert.match(aimHint(null).line,/perdido de vista/);
 assert.ok(aimHint({ok:false,reason:'ap'}).line);
});
