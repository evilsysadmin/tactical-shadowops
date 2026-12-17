import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseGuardStep} from '../src/guardTactics.js';
import {attackProtection} from '../src/cover.js';

const target={x:4,y:1,hp:100},other={x:0,y:3,hp:100};
const guard=id=>({x:4,y:3,hp:50,profile:{id}});
const geometry={obstacles:[{x:3.5,y:3.65,w:.2,h:.2}],sight:()=>true,clearTravel:()=>true};
const opts={maxStep:.7,knownThreats:[target,other]};
const protection=(a,b)=>attackProtection(geometry,a,b).multiplier;

test('a trained guard can improve cover against a known second contact without worsening the primary exchange',()=>{
 for(const id of ['specialist','veteran']){
  const g=guard(id);
  assert.equal(chooseGuardStep(geometry,g,target,{maxStep:.7}),null);
  const step=chooseGuardStep(geometry,g,target,opts);
  assert.ok(step);
  assert.equal(step.kind,'cover');
  assert.equal(protection(target,step),protection(target,g));
  assert.equal(protection(step,target),protection(g,target));
  assert.ok(protection(other,step)<protection(other,g));
 }
 for(const id of ['security','patrol'])assert.equal(chooseGuardStep(geometry,guard(id),target,opts),null);
});
test('secondary cover cannot bypass visibility, travel, occupation or step budget',()=>{
 const g=guard('veteran');
 assert.equal(chooseGuardStep({...geometry,sight:(a,b)=>a!==other&&b!==other},g,target,opts),null);
 assert.equal(chooseGuardStep(geometry,g,target,{...opts,knownThreats:[{...other,hidden:0},{...other,hp:0},{...other,x:-10}]}),null);
 assert.equal(chooseGuardStep({...geometry,clearTravel:()=>false},g,target,opts),null);
 assert.equal(chooseGuardStep(geometry,g,target,{...opts,occupied:()=>true}),null);
 assert.equal(chooseGuardStep(geometry,g,target,{...opts,maxStep:.5}),null);
});
