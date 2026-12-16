import {makeLoadout,configureWeapon,switchWeapon,activeWeapon} from '../src/loadout.js';
import {weaponPoseClass} from '../src/directionalAim.js';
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

test('canonical R2 rollout requests six generic sheets and published weapon variants; override and opt-out stay supported',()=>{
 const keys=['vega','echo','guard','guard_elite','guard_heavy','guard_technical'];
 assert.deepEqual(directionalIdleTargets(),[...keys.map(key=>({key,url:DEFAULT_IDLE_SPRITE_BASE+'/'+key+'_idle_8.webp'})),{key:'vega-pistol',url:DEFAULT_IDLE_SPRITE_BASE+'/vega_idle_pistol_8.webp'},{key:'vega-smg',url:DEFAULT_IDLE_SPRITE_BASE+'/vega_idle_smg_8.webp'},{key:'vega-rifle',url:DEFAULT_IDLE_SPRITE_BASE+'/vega_idle_rifle_8.webp'},{key:'echo-pistol',url:DEFAULT_IDLE_SPRITE_BASE+'/echo_idle_pistol_8.webp'},{key:'echo-smg',url:DEFAULT_IDLE_SPRITE_BASE+'/echo_idle_smg_8.webp'},{key:'echo-rifle',url:DEFAULT_IDLE_SPRITE_BASE+'/echo_idle_rifle_8.webp'}]);
 assert.deepEqual(directionalIdleTargets(DEFAULT_IDLE_SPRITE_BASE+'/'),directionalIdleTargets());
 assert.deepEqual(directionalIdleTargets('off'),[]);
 assert.deepEqual(directionalIdleTargets('/sprites/local/').map(x=>x.key),[...keys,'vega-pistol','vega-smg','vega-rifle','echo-pistol','echo-smg','echo-rifle']);
});

test('guard profiles keep one silhouette while standing, walking or stopping',()=>{
 const idle={frame:'idle'},all=new Set(['guard','guard_heavy','guard_technical','guard_elite']);
 for(const [profile,key] of [['patrol','guard'],['security','guard_heavy'],['specialist','guard_technical'],['veteran','guard_elite'],[undefined,'guard'],['unknown','guard'],['__proto__','guard']]){
  assert.equal(guardIdleKey(profile),key);
  assert.deepEqual(directionalIdlePose('guard',idle,Math.PI,all,profile),{texture:'premium-idle-'+key,frame:'w',rotation:0});
 }
 assert.equal(directionalIdlePose('guard',idle,0,new Set(['guard']),'veteran').texture,'premium-idle-guard');
 assert.equal(directionalIdlePose('guard',idle,0,new Set(['guard_elite']),'patrol'),null);
 assert.equal(directionalIdlePose('guard',idle,0,new Set(),'security'),null);
 for(const frame of ['aim','crouch','crouchAim','down'])assert.equal(directionalIdlePose('guard',{frame},0,all,'veteran'),null);
 for(const profile of ['patrol','security','specialist','veteran'])for(const available of [all,new Set(['guard']),new Set()])for(let dir=0;dir<8;dir++){
  const heading=dir*Math.PI/4;
  const guard={hp:100,mode:'combat',target:0};
  const standing=directionalIdlePose('guard',actorPose(guard,heading,false,false,true),heading,available,profile);
  for(const stride of [0,.25])assert.deepEqual(directionalIdlePose('guard',actorPose({...guard,stride},heading,true,false,true),heading,available,profile),standing);
  assert.deepEqual(directionalIdlePose('guard',actorPose(guard,heading,false,true,true),heading,available,profile),standing);
 }
 assert.equal(directionalIdlePose('vega',idle,0,all,'veteran'),null);
});

test('idle weapon variant is exact, with generic fallback and unchanged guard art',()=>{
 const loaded=new Set(['vega','vega-pistol','echo','guard','guard_elite']),pose={frame:'idle'};
 assert.deepEqual(directionalIdlePose('vega',pose,Math.PI,loaded,undefined,'pistol'),{texture:'premium-idle-vega-pistol',frame:'w',rotation:0});
 for(const family of ['smg','rifle',null,undefined])assert.equal(directionalIdlePose('vega',pose,0,loaded,undefined,family).texture,'premium-idle-vega');
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega']),undefined,'pistol').texture,'premium-idle-vega');
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega-pistol']),undefined,'smg'),null);
 assert.equal(directionalIdlePose('echo',pose,0,loaded,undefined,'pistol').texture,'premium-idle-echo');
 assert.equal(directionalIdlePose('guard',pose,0,loaded,'veteran','pistol').texture,'premium-idle-guard_elite');
 for(const frame of ['aim','walkA','crouch','down'])assert.equal(directionalIdlePose('vega',{frame},0,loaded,undefined,'pistol'),null);
});

test('switching active weapon selects the matching idle immediately',()=>{
 const loadout=makeLoadout(),loaded=new Set(['vega','vega-pistol','vega-smg']),pose={frame:'idle'};
 const select=()=>directionalIdlePose('vega',pose,0,loaded,undefined,weaponPoseClass(activeWeapon(loadout))).texture;
 assert.equal(select(),'premium-idle-vega-pistol');
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.equal(select(),'premium-idle-vega-smg');
 loaded.delete('vega-smg');
 assert.equal(select(),'premium-idle-vega');
 loaded.add('vega-smg');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.equal(select(),'premium-idle-vega-pistol');
});

test('SMG idle is independent of pistol, actor and other pose availability',()=>{
 const pose={frame:'idle'},loaded=new Set(['vega-smg','vega-pistol','echo']);
 for(let i=0;i<8;i++)assert.deepEqual(directionalIdlePose('vega',pose,i*Math.PI/4,loaded,undefined,'smg'),{texture:'premium-idle-vega-smg',frame:IDLE_DIRECTIONS[i],rotation:0});
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega-pistol']),undefined,'smg'),null);
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega-smg']),undefined,'pistol'),null);
 assert.equal(directionalIdlePose('echo',pose,0,loaded,undefined,'smg').texture,'premium-idle-echo');
 assert.equal(directionalIdlePose('vega',pose,0,loaded,undefined,'rifle'),null);
 for(const frame of ['aim','walkA','crouchAim','down'])assert.equal(directionalIdlePose('vega',{frame},0,loaded,undefined,'smg'),null);
});

test('rifle idle uses all eight authored directions and exact actor/family matching',()=>{
 const pose={frame:'idle'},loaded=new Set(['vega','vega-rifle','vega-pistol','vega-smg','echo']);
 for(let i=0;i<8;i++)assert.deepEqual(directionalIdlePose('vega',pose,i*Math.PI/4,loaded,undefined,weaponPoseClass({category:'rifles'})),{texture:'premium-idle-vega-rifle',frame:IDLE_DIRECTIONS[i],rotation:0});
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega','vega-smg']),undefined,'rifle').texture,'premium-idle-vega');
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega-smg','vega-pistol']),undefined,'rifle'),null);
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['vega-rifle']),undefined,'pistol'),null);
 assert.equal(directionalIdlePose('echo',pose,0,loaded,undefined,'rifle').texture,'premium-idle-echo');
 for(const frame of ['aim','walkA','crouchAim','down'])assert.equal(directionalIdlePose('vega',{frame},0,loaded,undefined,'rifle'),null);
});

test('ECHO pistol idle uses its own eight directions and independent fallback',()=>{
 const pose={frame:'idle'},loaded=new Set(['echo','echo-pistol','vega','vega-pistol']);
 for(let i=0;i<8;i++)assert.deepEqual(directionalIdlePose('echo',pose,i*Math.PI/4,loaded,undefined,'pistol'),{texture:'premium-idle-echo-pistol',frame:IDLE_DIRECTIONS[i],rotation:0});
 assert.equal(directionalIdlePose('echo',pose,0,new Set(['echo','vega-pistol']),undefined,'pistol').texture,'premium-idle-echo');
 assert.equal(directionalIdlePose('echo',pose,0,new Set(['vega-pistol']),undefined,'pistol'),null);
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['echo-pistol']),undefined,'pistol'),null);
 const loadout=makeLoadout();
 const select=()=>directionalIdlePose('echo',pose,0,loaded,undefined,weaponPoseClass(activeWeapon(loadout))).texture;
 assert.equal(select(),'premium-idle-echo-pistol');
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.equal(select(),'premium-idle-echo');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.equal(select(),'premium-idle-echo-pistol');
 for(const frame of ['aim','walkA','crouchAim','down'])assert.equal(directionalIdlePose('echo',{frame},0,loaded,undefined,'pistol'),null);
});

test('ECHO SMG idle selects exact active family in every direction',()=>{
 const pose={frame:'idle'},loaded=new Set(['echo','echo-pistol','echo-smg','vega-smg']);
 for(let i=0;i<8;i++)assert.deepEqual(directionalIdlePose('echo',pose,i*Math.PI/4,loaded,undefined,'smg'),{texture:'premium-idle-echo-smg',frame:IDLE_DIRECTIONS[i],rotation:0});
 const loadout=makeLoadout();
 const select=()=>directionalIdlePose('echo',pose,0,loaded,undefined,weaponPoseClass(activeWeapon(loadout))).texture;
 assert.equal(select(),'premium-idle-echo-pistol');
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.equal(select(),'premium-idle-echo-smg');
 loaded.delete('echo-smg');
 assert.equal(select(),'premium-idle-echo');
 loaded.add('echo-smg');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.equal(select(),'premium-idle-echo-pistol');
 assert.equal(directionalIdlePose('echo',pose,0,new Set(['vega-smg','echo-pistol']),undefined,'smg'),null);
 assert.equal(directionalIdlePose('vega',pose,0,new Set(['echo-smg']),undefined,'smg'),null);
 for(const frame of ['aim','walkA','crouchAim','down'])assert.equal(directionalIdlePose('echo',{frame},0,loaded,undefined,'smg'),null);
});

test('ECHO rifle completes the symmetric actor and weapon idle matrix',()=>{
 const pose={frame:'idle'},families=['pistol','smg','rifle'],actors=['vega','echo'];
 const loaded=new Set(actors.flatMap(actor=>[actor,...families.map(family=>actor+'-'+family)]));
 for(const actor of actors)for(const family of families)for(let i=0;i<8;i++){
  assert.deepEqual(directionalIdlePose(actor,pose,i*Math.PI/4,loaded,undefined,family),{texture:'premium-idle-'+actor+'-'+family,frame:IDLE_DIRECTIONS[i],rotation:0});
 }
 assert.equal(directionalIdlePose('echo',pose,0,loaded,undefined,weaponPoseClass({category:'rifles'})).texture,'premium-idle-echo-rifle');
 loaded.delete('echo-rifle');
 assert.equal(directionalIdlePose('echo',pose,0,loaded,undefined,'rifle').texture,'premium-idle-echo');
 assert.equal(directionalIdlePose('echo',pose,0,new Set(['vega-rifle','echo-smg']),undefined,'rifle'),null);
 for(const frame of ['aim','walkA','crouchAim','down'])assert.equal(directionalIdlePose('echo',{frame},0,loaded,undefined,'rifle'),null);
});
