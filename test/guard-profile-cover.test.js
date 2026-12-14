import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseGuardStep,guardCoverThreshold} from '../src/guardTactics.js';
import {attackProtection} from '../src/cover.js';

const target={x:0,y:0,hp:100};
const guard=(id,hp)=>({x:4,y:0,hp,...(id?{profile:{id}}:{})});
// A nearby obstacle offers a better cover exchange at an adjacent point.
const geometry={
 obstacles:[{x:3.5,y:.65,w:.2,h:.2}],
 sight:()=>true,
 clearTravel:()=>true
};

test('cover thresholds reward training while keeping legacy patrol behaviour',()=>{
 assert.equal(guardCoverThreshold(guard(null,100)),50);
 assert.equal(guardCoverThreshold(guard('unknown',100)),50);
 assert.equal(guardCoverThreshold(guard('patrol',100)),50);
 assert.equal(guardCoverThreshold(guard('security',100)),60);
 assert.equal(guardCoverThreshold(guard('specialist',100)),75);
 assert.equal(guardCoverThreshold(guard('veteran',100)),85);
});

test('a veteran considers a beneficial cover move before a patrol does',()=>{
 const baseline=chooseGuardStep(geometry,guard('patrol',50),target);
 assert.ok(baseline);
 assert.equal(chooseGuardStep(geometry,guard('patrol',80),target),null);
 assert.equal(chooseGuardStep(geometry,guard('specialist',80),target),null);
 assert.deepEqual(chooseGuardStep(geometry,guard('veteran',80),target),baseline);
 assert.equal(chooseGuardStep(geometry,guard('veteran',86),target),null);
});

test('training cannot bypass movement, sight or cover-improvement requirements',()=>{
 const g=guard('veteran',80);
 assert.equal(chooseGuardStep(geometry,g,target,{occupied:()=>true}),null);
 assert.equal(chooseGuardStep(geometry,g,target,{maxStep:.5}),null);
 assert.equal(chooseGuardStep({...geometry,sight:()=>false},g,target),null);
 assert.equal(chooseGuardStep({...geometry,obstacles:[]},g,target),null);
 assert.equal(chooseGuardStep(geometry,guard('veteran',0),target),null);
});

test('trained guards avoid worsening cover against a second visible operative',()=>{
 const g=guard('veteran',50),other={x:4,y:2,hp:100};
 const original=chooseGuardStep(geometry,g,target);
 assert.ok(original);
 const oldProtection=attackProtection(geometry,other,g).multiplier;
 assert.ok(attackProtection(geometry,other,original).multiplier>oldProtection);
 const planned=chooseGuardStep(geometry,g,target,{knownThreats:[target,other]});
 assert.notDeepEqual(planned,original);
 if(planned)assert.ok(attackProtection(geometry,other,planned).multiplier<=oldProtection);
 assert.deepEqual(chooseGuardStep(geometry,guard('patrol',50),target,{knownThreats:[other]}),original);
});

test('second contact awareness does not use hidden, distant or fallen operatives',()=>{
 const g=guard('specialist',50),other={x:4,y:2,hp:100};
 const concealed={...geometry,sight:(a,b)=>a!==other&&b!==other};
 const original=chooseGuardStep(geometry,g,target);
 assert.deepEqual(chooseGuardStep(concealed,g,target,{knownThreats:[other]}),original);
 assert.deepEqual(chooseGuardStep(geometry,g,target,{knownThreats:[{...other,hp:0},{...other,y:12},{...other,hidden:0}]}),original);
});
