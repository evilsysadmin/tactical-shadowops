import test from 'node:test';
import assert from 'node:assert/strict';
import {guardShaken,consumePatrolHesitation,patrolHesitating} from '../src/guardMorale.js';
import {chooseGuardStep} from '../src/guardTactics.js';
import {attackProtection} from '../src/cover.js';
const guard=id=>({x:4,y:0,hp:100,profile:{id}});
const target={x:0,y:0,hp:100};
const fallen={x:3,y:0,hp:0},second={x:2,y:0,hp:0};
const geometry={obstacles:[{x:3.5,y:.65,w:.2,h:.2}],sight:()=>true,clearTravel:()=>true};
test('only observed unstashed distinct casualties affect susceptible profiles',()=>{
 const patrol=guard('patrol'),security=guard('security'),visible=()=>true;
 assert.equal(guardShaken(patrol,[fallen],visible),true);
 assert.equal(guardShaken(patrol,[fallen],()=>false),false);
 assert.equal(guardShaken(patrol,[{...fallen,stashed:true},{...fallen,hp:1}],visible),false);
 assert.equal(guardShaken(security,[fallen,fallen],visible),false);
 assert.equal(guardShaken(security,[fallen,second],visible),true);
 for(const id of ['veteran','specialist','unknown'])assert.equal(guardShaken(guard(id),[fallen,second],visible),false);
});
test('shaken patrol considers real defensive cover even when healthy, never bypasses movement constraints',()=>{
 const g=guard('patrol');
 assert.equal(chooseGuardStep(geometry,g,target),null);
 const step=chooseGuardStep(geometry,g,target,{shaken:true});
 assert.ok(step);
 assert.equal(step.kind,'cover');
 assert.ok(attackProtection(geometry,target,step).multiplier<attackProtection(geometry,target,g).multiplier);
 assert.equal(chooseGuardStep(geometry,g,target,{shaken:true,occupied:()=>true}),null);
 assert.equal(chooseGuardStep(geometry,g,target,{shaken:true,maxStep:.5}),null);
 assert.equal(chooseGuardStep({...geometry,obstacles:[]},g,target,{shaken:true}),null);
});

test('patrol morale hesitation is bounded to one visible game reaction and persists in a snapshot',()=>{
 const g=guard('patrol');
 assert.equal(consumePatrolHesitation(g,3),false);
 assert.equal(consumePatrolHesitation(g,3,{shaken:true,disrupted:true}),false);
 assert.equal(consumePatrolHesitation(g,0,{shaken:true}),false);
 assert.equal(consumePatrolHesitation(g,3,{shaken:true}),true);
 assert.equal(patrolHesitating(g,3),true);
 assert.equal(patrolHesitating(g,4),false);
 const restored=JSON.parse(JSON.stringify(g));
 assert.equal(consumePatrolHesitation(restored,4,{shaken:true}),false);
 for(const id of ['security','specialist','veteran','unknown'])assert.equal(consumePatrolHesitation(guard(id),3,{shaken:true}),false);
 assert.equal(patrolHesitating({...g,hp:0},3),false);
});

test('visible veteran cohesion buffers one casualty without granting morale immunity',()=>{
 const patrol=guard('patrol'),security=guard('security'),veteran=guard('veteran');
 const third={x:1,y:0,hp:0},visible=()=>true;
 assert.equal(guardShaken(patrol,[fallen,veteran],visible),false);
 assert.equal(guardShaken(patrol,[fallen,second,veteran],visible),true);
 assert.equal(guardShaken(security,[fallen,second,veteran],visible),false);
 assert.equal(guardShaken(security,[fallen,second,third,veteran],visible),true);
 assert.equal(guardShaken(patrol,[fallen,veteran],o=>o!==veteran),true);
 assert.equal(guardShaken(patrol,[fallen,{...veteran,stashed:true}],visible),true);
 assert.equal(guardShaken(patrol,[fallen,{...veteran,hp:0}],visible),true);
 assert.equal(guardShaken(patrol,[fallen,guard('specialist')],visible),true);
 assert.equal(guardShaken(patrol,[fallen,second,veteran,guard('veteran')],visible),true);
 assert.equal(guardShaken(patrol,[fallen,fallen,veteran],visible),false);
 assert.equal(guardShaken(patrol,[veteran],visible),false);
});

test('morale only checks visibility for casualties and relevant veteran support',()=>{
 const patrol=guard('patrol'),hiddenVeteran=guard('veteran'),visibleVeteran=guard('veteran');
 const irrelevant=[guard('security'),guard('specialist'),guard('veteran')];
 const observed=[];
 const visible=other=>{observed.push(other);return other!==hiddenVeteran;};
 assert.equal(guardShaken(patrol,[patrol,irrelevant[0],fallen,hiddenVeteran,visibleVeteran,...irrelevant.slice(1),fallen],visible),false);
 assert.deepEqual(observed,[fallen,hiddenVeteran,visibleVeteran]);
});
