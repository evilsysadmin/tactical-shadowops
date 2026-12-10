import test from 'node:test';
import assert from 'node:assert/strict';
import {directionalWalkTargets,DEFAULT_WALK_SPRITE_BASE,walkAtlasFrames,walkPhase,directionalWalkPose} from '../src/directionalWalk.js';
import {actorPose} from '../src/sprites.js';
test('walk atlas uses 8 directional rows and 4 equal phase columns',()=>{
 const frames=walkAtlasFrames(1024,2048);
 assert.equal(frames.length,32);
 assert.deepEqual(frames[0],{name:'e-0',x:0,y:0,w:256,h:256});
 assert.deepEqual(frames[31],{name:'ne-3',x:768,y:1792,w:256,h:256});
 assert.equal(walkAtlasFrames(1024,512),null);
 assert.equal(walkAtlasFrames(1023,2046),null);
});
test('four phases depend on actual cumulative distance, not time',()=>{
 assert.deepEqual([0,.125,.25,.375,.5,.625,1.25].map(walkPhase),[0,1,2,3,0,1,2]);
 assert.equal(walkPhase(NaN),0);
 assert.equal(walkPhase(-1),0);
});
test('operatives use their independent walk sheets with truthful direction and fallback',()=>{
 const a={name:'Vega',hp:100,stride:.375},loaded=new Set(['vega']);
 const pose=actorPose(a,Math.PI,true);
 assert.deepEqual(directionalWalkPose('vega',pose,Math.PI,a.stride,loaded),{texture:'premium-walk-vega',frame:'w-3',rotation:0});
 assert.equal(directionalWalkPose('vega',pose,0,a.stride,new Set()),null);
 assert.equal(directionalWalkPose('echo',pose,0,a.stride,loaded),null);
 const echo={name:'Echo',hp:100,stride:.125};
 const echoOnly=new Set(['echo']);
 assert.deepEqual(directionalWalkPose('echo',actorPose(echo,-Math.PI/2,true),-Math.PI/2,echo.stride,echoOnly),{texture:'premium-walk-echo',frame:'n-1',rotation:0});
 assert.equal(directionalWalkPose('vega',pose,0,a.stride,echoOnly),null);
 assert.equal(directionalWalkPose('guard',pose,0,a.stride,new Set(['guard'])),null);
 for(const p of [actorPose(echo,0,false),actorPose(echo,0,true,true),actorPose({...echo,crouch:true},0,true),actorPose({...echo,hp:0},0,true)])assert.equal(directionalWalkPose('echo',p,0,echo.stride,echoOnly),null);
 for(const p of [actorPose(a,0,false),actorPose(a,0,true,true),actorPose({...a,crouch:true},0,true),actorPose({...a,hp:0},0,true)])assert.equal(directionalWalkPose('vega',p,0,a.stride,loaded),null);
});
test('canonical rollout and explicit opt-out',()=>{
 assert.deepEqual(directionalWalkTargets(),['vega','echo'].map(key=>({key,url:DEFAULT_WALK_SPRITE_BASE+'/'+key+'_walk_8x4.webp'})));
 assert.deepEqual(directionalWalkTargets('off'),[]);
 assert.deepEqual(directionalWalkTargets('/local/').map(x=>x.url),['/local/vega_walk_8x4.webp','/local/echo_walk_8x4.webp']);
});
