import test from 'node:test';
import assert from 'node:assert/strict';
import {IDLE_DIRECTIONS,idleDirection,idleAtlasFrames,directionalIdlePose,directionalIdleTargets,DEFAULT_IDLE_SPRITE_BASE,guardIdleKey} from '../src/directionalIdle.js';
import {actorPose} from '../src/sprites.js';
test('eight authored headings follow screen coordinates and wrap',()=>{
 IDLE_DIRECTIONS.forEach((dir,i)=>{assert.equal(idleDirection(i*Math.PI/4),dir);assert.equal(idleDirection((i-8)*Math.PI/4),dir);});
 assert.equal(idleDirection(Math.PI/8-.001),'e');
 assert.equal(idleDirection(Math.PI/8+.001),'se');
 assert.equal(idleDirection(-Math.PI/8-.001),'ne');
});
test('4x2 directional sheet has eight square cells in explicit order',()=>{
 const frames=idleAtlasFrames(1024,512);
 assert.deepEqual(frames[0],{name:'e',x:0,y:0,w:256,h:256});
 assert.deepEqual(frames[7],{name:'ne',x:768,y:256,w:256,h:256});
 assert.equal(idleAtlasFrames(1024,1024),null);
 assert.equal(idleAtlasFrames(1022,511),null);
});
test('directional art only replaces living idle when its own sheet is loaded',()=>{
 const loaded=new Set(['vega']),actor={name:'Vega',hp:100};
 assert.deepEqual(directionalIdlePose('vega',actorPose(actor,Math.PI,false),Math.PI,loaded),{texture:'premium-idle-vega',frame:'w',rotation:0});
 assert.equal(directionalIdlePose('echo',actorPose(actor,0,false),0,loaded),null);
 loaded.add('echo');
 assert.deepEqual(directionalIdlePose('echo',actorPose({name:'Echo',hp:100},Math.PI/2,false),Math.PI/2,loaded),{texture:'premium-idle-echo',frame:'s',rotation:0});
 assert.equal(directionalIdlePose('guard',actorPose(actor,0,false),0,loaded),null);
 for(const pose of [actorPose(actor,0,true),actorPose(actor,0,false,true),actorPose({...actor,crouch:true},0,false),actorPose({...actor,hp:0},0,false)])assert.equal(directionalIdlePose('vega',pose,0,loaded),null);
});

test('canonical R2 rollout requests all six independent sheets; override and opt-out stay supported',()=>{
 const keys=['vega','echo','guard','guard_elite','guard_heavy','guard_technical'];
 assert.deepEqual(directionalIdleTargets(),keys.map(key=>({key,url:DEFAULT_IDLE_SPRITE_BASE+'/'+key+'_idle_8.webp'})));
 assert.deepEqual(directionalIdleTargets(DEFAULT_IDLE_SPRITE_BASE+'/'),directionalIdleTargets());
 assert.deepEqual(directionalIdleTargets('off'),[]);
 assert.deepEqual(directionalIdleTargets('/sprites/local/').map(x=>x.key),keys);
});

test('real enemy profiles select matching cosmetic idle art and handle absent sheets independently',()=>{
 const idle={frame:'idle'},all=new Set(['guard','guard_heavy','guard_technical','guard_elite']);
 for(const [profile,key] of [['patrol','guard'],['security','guard_heavy'],['specialist','guard_technical'],['veteran','guard_elite'],[undefined,'guard'],['unknown','guard'],['__proto__','guard']]){
  assert.equal(guardIdleKey(profile),key);
  assert.deepEqual(directionalIdlePose('guard',idle,Math.PI,all,profile),{texture:'premium-idle-'+key,frame:'w',rotation:0});
 }
 assert.equal(directionalIdlePose('guard',idle,0,new Set(['guard']),'veteran').texture,'premium-idle-guard');
 assert.equal(directionalIdlePose('guard',idle,0,new Set(['guard_elite']),'patrol'),null);
 assert.equal(directionalIdlePose('guard',idle,0,new Set(),'security'),null);
 for(const frame of ['walkA','walkB','aim','crouch','crouchAim','down'])assert.equal(directionalIdlePose('guard',{frame},0,all,'veteran'),null);
 assert.equal(directionalIdlePose('vega',idle,0,all,'veteran'),null);
});
