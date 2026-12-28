import test from 'node:test';
import assert from 'node:assert/strict';
import {rivalLow} from '../src/rivalStance.js';
import {crewGuardPose,crewIdleTargets} from '../src/directionalIdle.js';
import {existsSync} from 'node:fs';
const crate={x:4.6,y:2,w:.4,h:.6},geometry={obstacles:[crate],sight:()=>true},open={obstacles:[],sight:()=>true};
const guard=more=>({hp:100,x:5.2,y:2.8,mode:'combat',engaged:true,lastSeen:{x:1,y:2.5},...more});
test('a rival goes low only behind something that shields them',()=>{
 assert.equal(rivalLow(guard({y:2.3}),geometry,3),true);assert.equal(rivalLow(guard(),open,3),false);
 assert.equal(rivalLow(guard({y:2.3,route:[{x:1,y:1}]}),geometry,3),false);assert.equal(rivalLow(guard({y:2.3,mode:'patrol',engaged:false}),geometry,3),false);
});
test('pinned, hiding and surrendered people stay down; bodies do not',()=>{
 assert.equal(rivalLow(guard({pinnedRound:3}),open,3),true);assert.equal(rivalLow(guard({pinnedRound:2}),open,3),false);
 assert.equal(rivalLow({hp:1,mode:'informed',hidRound:2,route:[]},open,4),true);assert.equal(rivalLow(guard({surrendered:true}),open,3),true);
 assert.equal(rivalLow(guard({hp:0,surrendered:true}),open,3),false);
});
test('the low drawing is used when loaded and exists for every look',()=>{
 const loaded=new Set(['street_thug']);assert.equal(crewGuardPose('thug',0,loaded,{low:true}).texture,'premium-idle-street_thug');
 const staff=new Set(['hotel_staff','hotel_staff_crouch']);assert.equal(crewGuardPose('hotel-staff',0,staff,{low:true}).texture,'premium-idle-hotel_staff_crouch');
 assert.doesNotMatch(crewGuardPose('hotel-staff',0,staff,{low:true,down:true}).texture,/crouch/);
 for(const t of crewIdleTargets('public/art/enemies').filter(t=>/_(crouch|motion)$/.test(t.key)))assert.ok(existsSync(new URL('../'+t.url,import.meta.url)),t.url);
});
