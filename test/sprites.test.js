import test from 'node:test';import assert from 'node:assert/strict';import {ACTOR_DISPLAY_SIZE,actorPose,actorKey,ACTOR_FRAMES,PROP_FRAMES,SHEETS,spriteUrl,DEFAULT_SPRITE_BASE} from '../src/sprites.js';
test('all source crops fit 1254px sheets',()=>{for(const [x,y,w,h] of [...Object.values(ACTOR_FRAMES),...Object.values(PROP_FRAMES)])assert.ok(x>=0&&y>=0&&x+w<=1254&&y+h<=1254);});
test('sprite states and direction stay consistent',()=>{const p={hp:100,stride:0};assert.equal(actorPose(p,Math.PI/2,false).rotation,0);assert.equal(actorPose(p,-Math.PI/4,true).rotation,-3*Math.PI/4);assert.equal(actorPose(p,0,true).frame,'walkA');p.stride=.3;assert.equal(actorPose(p,0,true).frame,'walkB');p.crouch=true;assert.equal(actorPose(p,0,true).frame,'sneakB');assert.equal(actorPose(p,0,false).frame,'crouch');p.hp=0;assert.equal(actorPose(p,0,true).frame,'down');});
test('R2 keys use bucket relative path and fixed asset names',()=>{assert.equal(actorKey({name:'Echo'},false),'echo');assert.equal(actorKey({},true),'guard');assert.equal(Object.keys(SHEETS).length,4);assert.equal(spriteUrl(DEFAULT_SPRITE_BASE+'/', 'vega'),DEFAULT_SPRITE_BASE+'/vega_tactical_operative_sprite_sheet.webp');});

test('crouched attacks use a dedicated aim pose',()=>{const p={hp:100,crouch:true,target:0};assert.equal(actorPose(p,0,false).frame,'crouchAim');});

test('guard sprites track world heading while idle, walking and aiming, including north and west',()=>{
 const p={hp:100,stride:0,mode:'patrol'};
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2,Math.PI/4]){
  for(const [moving,shooting] of [[false,false],[true,false],[false,true]]){
   const pose=actorPose(p,angle,moving,shooting);
   assert.ok(Math.abs(Math.cos(pose.rotation+Math.PI/2)-Math.cos(angle))<1e-10);
   assert.ok(Math.abs(Math.sin(pose.rotation+Math.PI/2)-Math.sin(angle))<1e-10);
  }
 }
 assert.equal(actorPose({...p,hp:0},Math.PI,true).rotation,0);
 assert.equal(actorPose({...p,name:'Vega'},-Math.PI/2,true).rotation,0);
 assert.equal(actorPose({...p,name:'Echo'},Math.PI/2,true).rotation,0);
});

test('all actor poses use the larger visual footprint consistently',()=>{
 assert.equal(ACTOR_DISPLAY_SIZE,56);
 for(const actor of [{hp:100},{hp:100,crouch:true},{hp:100,target:0},{hp:0}])for(const moving of [false,true])for(const shooting of [false,true])assert.equal(actorPose(actor,0,moving,shooting).size,ACTOR_DISPLAY_SIZE);
});
