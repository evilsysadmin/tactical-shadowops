import test from 'node:test';
import assert from 'node:assert/strict';
import {IDLE_DIRECTIONS,idleDirection,idleAtlasFrames,directionalIdlePose,directionalIdleTargets,DEFAULT_IDLE_SPRITE_BASE} from '../src/directionalIdle.js';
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

test('canonical R2 rollout requests VEGA and ECHO art only; override and opt-out stay supported',()=>{
 assert.deepEqual(directionalIdleTargets(),[{key:'vega',url:DEFAULT_IDLE_SPRITE_BASE+'/vega_idle_8.webp'},{key:'echo',url:DEFAULT_IDLE_SPRITE_BASE+'/echo_idle_8.webp'}]);
 assert.deepEqual(directionalIdleTargets(DEFAULT_IDLE_SPRITE_BASE+'/'),directionalIdleTargets());
 assert.deepEqual(directionalIdleTargets('off'),[]);
 assert.deepEqual(directionalIdleTargets('/sprites/local/').map(x=>x.key),['vega','echo','guard']);
});
