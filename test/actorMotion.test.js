import test from 'node:test';
import assert from 'node:assert/strict';
import {makeActorMotion} from '../src/actorMotion.js';
test('movement pose survives gaps between simulation ticks and settles on stop',()=>{const m=makeActorMotion(),a={hp:100,stride:0};assert.equal(m.sample(a,0).moving,false);a.stride=.1;assert.equal(m.sample(a,.04).moving,true);assert.equal(m.sample(a,.10).moving,true);assert.equal(m.sample(a,.19).moving,false);a.stride=.2;assert.equal(m.sample(a,.20).moving,true);assert.equal(m.sample(a,.21,{active:false}).moving,false);assert.equal(m.sample(a,.22).moving,false);});
test('aim follows real shots, persists briefly, and never animates a fallen actor',()=>{const m=makeActorMotion(),a={hp:100,stride:0};assert.equal(m.sample(a,0,{shooting:true}).aiming,true);assert.equal(m.sample(a,.15).aiming,true);assert.equal(m.sample(a,.23).aiming,false);m.sample(a,.24,{shooting:true});a.hp=0;assert.deepEqual(m.sample(a,.25,{shooting:true}),{moving:false,aiming:false,scale:1});});
test('stance easing is bounded, independent per actor and respects reduced motion',()=>{const m=makeActorMotion(),a={hp:100,stride:0},b={hp:100,stride:0};m.sample(a,0);a.crouch=true;assert.ok(m.sample(a,.1).scale<1);assert.equal(m.sample(b,.1).scale,1);assert.equal(m.sample(a,.11,{reduced:true}).scale,1);assert.equal(m.sample(a,.3).scale,1);});

test('final stride smoothly settles to neutral before switching to idle',()=>{const m=makeActorMotion(),a={hp:100,stride:0};m.sample(a,0);a.stride=.0625;const walking=m.sample(a,.02),coast=m.sample(a,.12),end=m.sample(a,.159),idle=m.sample(a,.161);assert.ok(walking.scale>1);assert.ok(coast.moving&&coast.scale>1&&coast.scale<walking.scale);assert.ok(end.moving&&Math.abs(end.scale-1)<.0001);assert.equal(idle.moving,false);assert.equal(idle.scale,1);});

test('last actual displacement renders once, then idle immediately when route ends',()=>{
 const m=makeActorMotion(),a={hp:100,stride:0};
 m.sample(a,0);
 a.stride=.1;assert.equal(m.sample(a,.016,{travelPending:true}).moving,true);
 a.stride=.15;assert.equal(m.sample(a,.032,{travelPending:false}).moving,true);
 const idle=m.sample(a,.048,{travelPending:false});
 assert.equal(idle.moving,false);assert.equal(idle.scale,1);
 assert.equal(m.sample(a,.064,{travelPending:true}).moving,false);
 a.stride=.16;assert.equal(m.sample(a,.08,{travelPending:true}).moving,true);
});
test('wait or cancel clears stale gait immediately without losing aim',()=>{
 const m=makeActorMotion(),a={hp:100,stride:0};
 m.sample(a,0);a.stride=.1;
 assert.equal(m.sample(a,.016,{shooting:true}).moving,true);
 const wait=m.sample(a,.032,{travelPending:false});
 assert.equal(wait.moving,false);assert.equal(wait.aiming,true);
 assert.equal(m.sample(a,.048,{travelPending:true}).moving,false);
});
test('distance counter reset is not movement and never revives a retained pose',()=>{
 const m=makeActorMotion(),a={hp:100,stride:2};
 m.sample(a,0);a.stride=2.1;assert.equal(m.sample(a,.02).moving,true);
 a.stride=0;assert.equal(m.sample(a,.03).moving,false);
 assert.equal(m.sample(a,.04).moving,false);
 a.stride=.05;assert.equal(m.sample(a,.05).moving,true);
 a.stride=NaN;assert.equal(m.sample(a,.06).moving,false);
});
