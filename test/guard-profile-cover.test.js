import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseGuardStep,chooseGuardTarget,guardCoverThreshold} from '../src/guardTactics.js';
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


const shooter={x:0,y:0,hp:100,profile:{id:'veteran'}};
const covered={x:2,y:0,hp:100};
const exposed={x:0,y:3,hp:100};
const targetGeometry={obstacles:[{x:1.4,y:.15,w:.2,h:.2}],sight:()=>true};
test('trained turn-based guards distinguish covered and exposed game contacts',()=>{
 assert.equal(attackProtection(targetGeometry,shooter,covered).kind,'partial');
 assert.equal(attackProtection(targetGeometry,shooter,exposed).kind,'none');
 const candidates=[exposed,covered],opts={turnBased:true};
 for(const id of ['specialist','veteran'])assert.equal(chooseGuardTarget(targetGeometry,{...shooter,profile:{id}},candidates,opts),exposed);
 for(const id of ['patrol','security','unknown'])assert.equal(chooseGuardTarget(targetGeometry,{...shooter,profile:{id}},candidates,opts),covered);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,candidates),covered);
 assert.equal(chooseGuardTarget({...targetGeometry,obstacles:[]},shooter,candidates,opts),covered);
 assert.deepEqual(candidates,[exposed,covered]);
});
test('target selection preserves sight, concealment, range, life and escort rules',()=>{
 const opts={turnBased:true};
 assert.equal(chooseGuardTarget({...targetGeometry,sight:(a,b)=>b!==exposed},shooter,[covered,exposed],opts),covered);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,[covered,{...exposed,hidden:0},{...exposed,hp:0},{...exposed,y:6}],opts),covered);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,[covered,exposed],{...opts,escort:covered}),covered);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,[covered,exposed],{...opts,escort:exposed}),covered);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,[{...covered,hp:0}],opts),undefined);
});

test('veterans recognize critical HP only between equally exposed game contacts',()=>{
 const open={...targetGeometry,obstacles:[]},opts={turnBased:true};
 const healthy={...covered},wounded={...exposed,hp:20,maxHp:100};
 assert.equal(chooseGuardTarget(open,shooter,[healthy,wounded],opts),wounded);
 assert.equal(chooseGuardTarget(open,{...shooter,profile:{id:'specialist'}},[healthy,wounded],opts),healthy);
 assert.equal(chooseGuardTarget(open,shooter,[healthy,wounded]),healthy);
 assert.equal(chooseGuardTarget(open,shooter,[healthy,wounded],{...opts,escort:healthy}),healthy);
 assert.equal(chooseGuardTarget(open,shooter,[healthy,{...wounded,hp:26}],opts),healthy);
 const durable={...wounded,hp:30,maxHp:120};
 assert.equal(chooseGuardTarget(open,shooter,[healthy,durable],opts),durable);
 assert.equal(chooseGuardTarget(targetGeometry,shooter,[{...covered,hp:10},exposed],opts),exposed);
 assert.equal(chooseGuardTarget(open,shooter,[healthy,{...wounded,hidden:0}],opts),healthy);
 assert.equal(chooseGuardTarget(open,shooter,[{...healthy,hp:15},wounded],opts).x,healthy.x);
});
