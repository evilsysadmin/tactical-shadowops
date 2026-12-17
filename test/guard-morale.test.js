import test from 'node:test';
import assert from 'node:assert/strict';
import {guardShaken} from '../src/guardMorale.js';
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
