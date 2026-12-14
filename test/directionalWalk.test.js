import test from 'node:test';
import assert from 'node:assert/strict';
import {directionalWalkTargets,DEFAULT_WALK_SPRITE_BASE,walkAtlasFrames,walkPhase,directionalWalkPose,walkKeysForSquad,loadDirectionalWalk} from '../src/directionalWalk.js';
import {actorPose} from '../src/sprites.js';
import {makeLoadout,configureWeapon,switchWeapon,activeWeapon} from '../src/loadout.js';
import {weaponPoseClass} from '../src/directionalAim.js';
import {IDLE_DIRECTIONS} from '../src/directionalIdle.js';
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
 assert.deepEqual(directionalWalkTargets(),[...['vega','echo'].map(key=>({key,url:DEFAULT_WALK_SPRITE_BASE+'/'+key+'_walk_8x4.webp'})),{key:'vega-pistol',url:DEFAULT_WALK_SPRITE_BASE+'/vega_walk_pistol_8x4.webp'},{key:'vega-smg',url:DEFAULT_WALK_SPRITE_BASE+'/vega_walk_smg_8x4.webp'},{key:'vega-rifle',url:DEFAULT_WALK_SPRITE_BASE+'/vega_walk_rifle_8x4.webp'},{key:'echo-pistol',url:DEFAULT_WALK_SPRITE_BASE+'/echo_walk_pistol_8x4.webp'},{key:'echo-smg',url:DEFAULT_WALK_SPRITE_BASE+'/echo_walk_smg_8x4.webp'},{key:'echo-rifle',url:DEFAULT_WALK_SPRITE_BASE+'/echo_walk_rifle_8x4.webp'}]);
 assert.deepEqual(directionalWalkTargets('off'),[]);
 assert.deepEqual(directionalWalkTargets('/local/').map(x=>x.url),['/local/vega_walk_8x4.webp','/local/echo_walk_8x4.webp','/local/vega_walk_pistol_8x4.webp','/local/vega_walk_smg_8x4.webp','/local/vega_walk_rifle_8x4.webp','/local/echo_walk_pistol_8x4.webp','/local/echo_walk_smg_8x4.webp','/local/echo_walk_rifle_8x4.webp']);
});

test('VEGA pistol walk preserves all 32 distance-driven frames for both walking states',()=>{
 const loaded=new Set(['vega','vega-pistol','echo']);
 for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose('vega',{frame},i*Math.PI/4,.125*phase,loaded,'pistol'),{texture:'premium-walk-vega-pistol',frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 const pose={frame:'walkA'};
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-pistol']),'pistol').texture,'premium-walk-vega-pistol');
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega']),'pistol').texture,'premium-walk-vega');
 for(const family of ['smg','rifle',null,undefined])assert.equal(directionalWalkPose('vega',pose,0,0,loaded,family).texture,'premium-walk-vega');
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-pistol']),'smg'),null);
 assert.equal(directionalWalkPose('echo',pose,0,0,loaded,'pistol').texture,'premium-walk-echo');
 assert.equal(directionalWalkPose('echo',pose,0,0,new Set(['vega-pistol']),'pistol'),null);
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('vega',{frame},0,0,loaded,'pistol'),null);
});
test('weapon switching changes walk texture without resetting distance phase',()=>{
 const loadout=makeLoadout(),loaded=new Set(['vega','vega-pistol','vega-smg']),pose={frame:'walkB'};
 const select=()=>directionalWalkPose('vega',pose,Math.PI,.375,loaded,weaponPoseClass(activeWeapon(loadout)));
 assert.deepEqual(select(),{texture:'premium-walk-vega-pistol',frame:'w-3',rotation:0});
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.deepEqual(select(),{texture:'premium-walk-vega-smg',frame:'w-3',rotation:0});
 loaded.delete('vega-smg');
 assert.deepEqual(select(),{texture:'premium-walk-vega',frame:'w-3',rotation:0});
 loaded.add('vega-smg');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.deepEqual(select(),{texture:'premium-walk-vega-pistol',frame:'w-3',rotation:0});
});

test('VEGA SMG walk covers eight directions and four distance phases independently',()=>{
 const loaded=new Set(['vega','vega-pistol','vega-smg','echo']),pose={frame:'walkA'};
 for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose('vega',{frame},i*Math.PI/4,.125*phase,loaded,'smg'),{texture:'premium-walk-vega-smg',frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-pistol']),'smg'),null);
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-smg']),'pistol'),null);
 assert.equal(directionalWalkPose('echo',pose,0,0,loaded,'smg').texture,'premium-walk-echo');
 assert.equal(directionalWalkPose('echo',pose,0,0,new Set(['vega-smg']),'smg'),null);
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('vega',{frame},0,0,loaded,'smg'),null);
});

test('VEGA rifle completes three-family directional walk matrix',()=>{
 const families=['pistol','smg','rifle'],loaded=new Set(['vega','echo',...families.map(f=>'vega-'+f)]);
 for(const family of families)for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose('vega',{frame},i*Math.PI/4,.125*phase,loaded,family),{texture:'premium-walk-vega-'+family,frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 const pose={frame:'walkA'};
 assert.equal(weaponPoseClass({category:'rifles'}),'rifle');
 loaded.delete('vega-rifle');
 assert.equal(directionalWalkPose('vega',pose,0,.375,loaded,'rifle').texture,'premium-walk-vega');
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-smg','vega-pistol']),'rifle'),null);
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['vega-rifle']),'smg'),null);
 assert.equal(directionalWalkPose('echo',pose,0,0,new Set(['echo','vega-rifle']),'rifle').texture,'premium-walk-echo');
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('vega',{frame},0,0,new Set(['vega-rifle']),'rifle'),null);
});

test('ECHO pistol walk selects all 32 frames without changing gait phase or actor identity',()=>{
 const loaded=new Set(['echo','echo-pistol','vega','vega-pistol']),pose={frame:'walkA'};
 for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose('echo',{frame},i*Math.PI/4,.125*phase,loaded,'pistol'),{texture:'premium-walk-echo-pistol',frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 const loadout=makeLoadout();
 const select=()=>directionalWalkPose('echo',pose,Math.PI,.375,loaded,weaponPoseClass(activeWeapon(loadout)));
 assert.deepEqual(select(),{texture:'premium-walk-echo-pistol',frame:'w-3',rotation:0});
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.deepEqual(select(),{texture:'premium-walk-echo',frame:'w-3',rotation:0});
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.deepEqual(select(),{texture:'premium-walk-echo-pistol',frame:'w-3',rotation:0});
 loaded.delete('echo-pistol');
 assert.deepEqual(select(),{texture:'premium-walk-echo',frame:'w-3',rotation:0});
 assert.equal(directionalWalkPose('echo',pose,0,0,new Set(['vega-pistol']),'pistol'),null);
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['echo-pistol']),'pistol'),null);
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('echo',{frame},0,0,new Set(['echo-pistol']),'pistol'),null);
});

test('ECHO SMG walk covers all directions and distance phases with isolated fallback',()=>{
 const loaded=new Set(['echo','echo-pistol','echo-smg','vega-smg']),pose={frame:'walkA'};
 for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose('echo',{frame},i*Math.PI/4,.125*phase,loaded,'smg'),{texture:'premium-walk-echo-smg',frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 const loadout=makeLoadout();
 const select=()=>directionalWalkPose('echo',pose,Math.PI,.375,loaded,weaponPoseClass(activeWeapon(loadout)));
 assert.deepEqual(select(),{texture:'premium-walk-echo-pistol',frame:'w-3',rotation:0});
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.deepEqual(select(),{texture:'premium-walk-echo-smg',frame:'w-3',rotation:0});
 loaded.delete('echo-smg');
 assert.deepEqual(select(),{texture:'premium-walk-echo',frame:'w-3',rotation:0});
 loaded.add('echo-smg');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.deepEqual(select(),{texture:'premium-walk-echo-pistol',frame:'w-3',rotation:0});
 assert.equal(directionalWalkPose('echo',pose,0,0,new Set(['vega-smg','echo-pistol']),'smg'),null);
 assert.equal(directionalWalkPose('vega',pose,0,0,new Set(['echo-smg']),'smg'),null);
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('echo',{frame},0,0,loaded,'smg'),null);
});

test('complete walk matrix preserves exact actor, weapon, heading and distance phase',()=>{
 const actors=['vega','echo'],families=['pistol','smg','rifle'];
 const loaded=new Set(actors.flatMap(actor=>[actor,...families.map(f=>actor+'-'+f)]));
 for(const actor of actors)for(const family of families)for(const frame of ['walkA','walkB'])for(let i=0;i<8;i++)for(let phase=0;phase<4;phase++){
  assert.deepEqual(directionalWalkPose(actor,{frame},i*Math.PI/4,.125*phase,loaded,family),{texture:'premium-walk-'+actor+'-'+family,frame:IDLE_DIRECTIONS[i]+'-'+phase,rotation:0});
 }
 const pose={frame:'walkA'};
 assert.equal(directionalWalkPose('echo',pose,0,.375,loaded,weaponPoseClass({category:'rifles'})).texture,'premium-walk-echo-rifle');
 for(const actor of actors)for(const family of families){
  const missing=new Set(loaded);missing.delete(actor+'-'+family);
  assert.deepEqual(directionalWalkPose(actor,pose,Math.PI,.375,missing,family),{texture:'premium-walk-'+actor,frame:'w-3',rotation:0});
  missing.delete(actor);
  assert.equal(directionalWalkPose(actor,pose,Math.PI,.375,missing,family),null);
 }
 for(const frame of ['idle','aim','crouch','crouchAim','down'])assert.equal(directionalWalkPose('echo',{frame},0,0,loaded,'rifle'),null);
});

test('walk preload selects generic and equipped families including inactive slots',()=>{
 const vega={name:'Vega',loadout:makeLoadout()},echo={name:'Echo',loadout:makeLoadout()};
 assert.deepEqual([...walkKeysForSquad([vega,echo])],['vega','echo','vega-pistol','echo-pistol']);
 assert.equal(configureWeapon(vega.loadout,'primary','mp5'),true);
 assert.deepEqual([...walkKeysForSquad([vega,echo])],['vega','echo','vega-smg','vega-pistol','echo-pistol']);
 assert.equal(switchWeapon(vega.loadout,'secondary'),true);
 assert.deepEqual([...walkKeysForSquad([vega,echo])],['vega','echo','vega-smg','vega-pistol','echo-pistol']);
 assert.deepEqual([...walkKeysForSquad([{name:'Unknown',loadout:vega.loadout},{name:'Echo'}])],['vega','echo']);
});
test('selective walk requests are deduplicated across pending, loaded and failed sheets',()=>{
 const images=[],registered=[],loaded=new Set();
 class FakeImage{
  constructor(){images.push(this);this.naturalWidth=1024;this.naturalHeight=2048;}
  set src(url){this.url=url;}
 }
 const scene={textures:{addImage(key){registered.push(key);return {add(){return true;}};},remove(){}}};
 const vega={name:'Vega',loadout:makeLoadout()},echo={name:'Echo',loadout:makeLoadout()},agents=[vega,echo];
 const ensure=loadDirectionalWalk(scene,'/local',loaded,agents,FakeImage);
 try{
  assert.equal(images.length,4);
  ensure(agents);assert.equal(images.length,4);
  for(const image of images.slice())image.onload();
  assert.equal(registered.length,4);
  assert.equal(configureWeapon(echo.loadout,'primary','mp5'),true);
  ensure(agents);ensure(agents);
  assert.equal(images.length,5);
  assert.equal(images[4].url,'/local/echo_walk_smg_8x4.webp');
  const pose={frame:'walkA'};
  assert.equal(directionalWalkPose('echo',pose,0,.25,loaded,'smg').texture,'premium-walk-echo');
  images[4].onerror();
  ensure(agents);assert.equal(images.length,5);
  assert.equal(directionalWalkPose('echo',pose,0,.25,loaded,'smg').texture,'premium-walk-echo');
  assert.equal(configureWeapon(vega.loadout,'primary','mp5'),true);
  ensure(agents);assert.equal(images.length,6);
  images[5].onload();
  assert.deepEqual(directionalWalkPose('vega',pose,0,.25,loaded,'smg'),{texture:'premium-walk-vega-smg',frame:'e-2',rotation:0});
  assert.equal(images.some(i=>i.url.includes('rifle')),false);
  assert.equal(loaded.has('echo-pistol'),true);
  const off=loadDirectionalWalk(scene,'off',new Set(),agents,FakeImage);off(agents);
  assert.equal(images.length,6);
 }finally{for(const image of images)image.onerror?.();}
});
