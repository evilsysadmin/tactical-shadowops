import test from 'node:test';import assert from 'node:assert/strict';import {ACTOR_DISPLAY_SIZE,actorPose,actorKey,ACTOR_FRAMES,PROP_FRAMES,SHEETS,spriteUrl,DEFAULT_SPRITE_BASE,applyActorFrame,LYING_SCALE} from '../src/sprites.js';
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

function recordingActorSprite(){
 const calls=[];
 const sprite={texture:{key:'premium-vega'},frame:{name:'idle',realWidth:418,realHeight:418},calls,originX:.5,originY:.5,
  setTexture(key,name){calls.push(['texture',key,name]);this.texture={key};this.frame={name,realWidth:key==='premium-vega'?418:256,realHeight:key==='premium-vega'?418:256};},
  setFrame(name){calls.push(['frame',name]);this.frame={...this.frame,name};},
  setOrigin(x,y){this.originX=x;this.originY=y;calls.push(['origin',x,y]);},
  setScale(scale){this.scale=scale;calls.push(['scale',scale]);}
 };
 return sprite;
}
test('directional idle walk aim retain a single authored footprint despite procedural motion',()=>{
 const sprite=recordingActorSprite();
 for(const actor of ['vega','echo'])for(const family of ['pistol','smg','rifle'])for(const [state,frame] of [['idle','e'],['walk','e-2'],['aim','e']]){
  applyActorFrame(sprite,{texture:'premium-'+state+'-'+actor+'-'+family,frame,size:56,directional:true,motionScale:.94});
  assert.equal(sprite.scale*256,56);
  applyActorFrame(sprite,{texture:sprite.texture.key,frame,size:56,directional:true,motionScale:1.025});
  assert.equal(sprite.scale*256,56);
 }
});
test('actor frame updates only when texture or frame changes, including fallback',()=>{
 const sprite=recordingActorSprite(),base={size:56,directional:true,texture:'premium-walk-vega-pistol',frame:'e-0'};
 applyActorFrame(sprite,base);applyActorFrame(sprite,base);
 applyActorFrame(sprite,{...base,frame:'e-1'});
 applyActorFrame(sprite,{...base,texture:'premium-walk-vega-smg',frame:'e-1'});
 applyActorFrame(sprite,{...base,texture:'premium-vega',frame:'walkA',directional:false});
 assert.deepEqual(sprite.calls.filter(c=>c[0]==='texture'||c[0]==='frame'),[
  ['texture','premium-walk-vega-pistol','e-0'],['frame','e-1'],
  ['texture','premium-walk-vega-smg','e-1'],['texture','premium-vega','walkA']
 ]);
 assert.equal(sprite.scale,56/418);
});
test('legacy procedural scale and fall squash remain available',()=>{
 const sprite=recordingActorSprite(),base={texture:'premium-vega',frame:'idle',size:56};
 applyActorFrame(sprite,{...base,motionScale:.97});
 assert.equal(sprite.scale,56*.97/418);
 applyActorFrame(sprite,{...base,frame:'down',falling:true,fallProgress:.5,motionScale:1.025});
 assert.equal(sprite.scale,56*.88/418);
});

test('measured origin stays constant through walking phases and resets on legacy or fall',()=>{
 const sprite=recordingActorSprite(),base={texture:'premium-walk-vega-pistol',size:56,directional:true};
 for(let phase=0;phase<4;phase++){
  applyActorFrame(sprite,{...base,frame:'e-'+phase});
  assert.equal(sprite.originX,.5+5/256);assert.equal(sprite.originY,.5);
 }
 assert.equal(sprite.calls.filter(c=>c[0]==='origin').length,1);
 applyActorFrame(sprite,{...base,texture:'premium-aim-vega-rifle',frame:'e'});
 assert.equal(sprite.originX,.5+12/256);
 applyActorFrame(sprite,{...base,texture:'premium-vega',frame:'walkA',directional:false});
 assert.equal(sprite.originX,.5);
 applyActorFrame(sprite,{...base,frame:'e-1'});
 applyActorFrame(sprite,{...base,frame:'e-1',falling:true,fallProgress:.4});
 assert.equal(sprite.originX,.5);assert.equal(sprite.originY,.5);
});


test('living guards remain upright after nonlethal hits and while shooting; only zero HP uses down',()=>{
 for(const hp of [100,75,1])for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const guard={hp,mode:'combat',stride:0};
  for(const shooting of [false,true])assert.equal(actorPose(guard,angle,false,shooting,true).frame,'idle');
  assert.equal(actorPose(guard,angle,true,false,true).frame,'walkA');
  assert.equal(actorPose({...guard,hp:0},angle,true,true,true).frame,'down');
 }
 assert.equal(actorPose({name:'Echo',hp:50,target:0},0,false,true).frame,'aim');
 assert.equal(actorPose({name:'Vega',hp:50,crouch:true},0,false,true).frame,'crouchAim');
});

test('a fallen body is drawn smaller than its cell, everyone standing is not',()=>{
 const sprite=()=>({texture:{key:'t'},frame:{name:'',realWidth:256,realHeight:256},originX:.5,originY:.5,setTexture(k,f){this.texture.key=k;this.frame.name=f;},setFrame(f){this.frame.name=f;},setOrigin(){},setScale(s){this.scale=s;return this;},setDisplaySize(w){this.scale=w/256;return this;}});
 const a=sprite(),b=sprite();applyActorFrame(a,{texture:'t',frame:'down',size:64,directional:true});applyActorFrame(b,{texture:'t',frame:'E-0',size:64,directional:true});
 assert.ok(Math.abs(a.scale/b.scale-LYING_SCALE)<1e-6);
});
