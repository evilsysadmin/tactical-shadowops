import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLoadout,configureWeapon,switchWeapon} from '../src/loadout.js';
import {equippedWeaponArtKeys} from '../src/directionalArtLoading.js';
import {directionalArtMetrics} from '../src/directionalArtMetrics.js';
import {loadDirectionalIdle,directionalIdlePose,directionalIdleTargets} from '../src/directionalIdle.js';
import {loadDirectionalAim,directionalAimPose,directionalAimTargets} from '../src/directionalAim.js';
import {loadDirectionalWalk,directionalWalkTargets} from '../src/directionalWalk.js';

test('all directional loaders share equipped families while full CI catalogs remain intact',()=>{
 const images=[],registered=new Set(),sets=[new Set(),new Set(),new Set()];
 class FakeImage{
  constructor(){images.push(this);}
  set src(url){this.url=url;this.naturalWidth=1024;this.naturalHeight=url.includes('_walk_')?2048:512;}
 }
 const scene={textures:{addImage(key){registered.add(key);return {add(){return true;}};},remove(key){registered.delete(key);}}};
 const vega={name:'Vega',loadout:makeLoadout()},echo={name:'Echo',loadout:makeLoadout()},squad=[vega,echo];
 const loaders=[loadDirectionalIdle,loadDirectionalWalk,loadDirectionalAim];
 const refresh=loaders.map((load,index)=>load(scene,'/local',sets[index],squad,FakeImage));
 const ensure=()=>refresh.forEach(fn=>fn(squad));
 const finish=()=>images.forEach(img=>img.onload?.());
 try{
  assert.deepEqual([...equippedWeaponArtKeys(squad)],['vega-pistol','echo-pistol']);
  assert.deepEqual([directionalIdleTargets().length,directionalWalkTargets().length,directionalAimTargets().length],[12,8,6]);
  assert.equal(images.length,14);
  assert.equal(directionalArtMetrics(scene).snapshot().pending,14);
  ensure();ensure();assert.equal(images.length,14);
  finish();assert.deepEqual(sets.map(s=>s.size),[8,4,2]);
  const initial=directionalArtMetrics(scene).snapshot();
  assert.equal(initial.loaded,14);assert.equal(initial.rgbaBytes,52*1024*1024);assert.equal(initial.pending,0);assert.equal(initial.failed,0);
  assert.equal(registered.has('premium-idle-guard_technical'),true);
  assert.equal(configureWeapon(echo.loadout,'primary','mp5'),true);
  ensure();ensure();assert.equal(images.length,17);
  assert.deepEqual([...equippedWeaponArtKeys(squad)],['vega-pistol','echo-smg','echo-pistol']);
  assert.equal(directionalIdlePose('echo',{frame:'idle'},0,sets[0],undefined,'smg').texture,'premium-idle-echo');
  assert.equal(directionalAimPose('echo',{frame:'aim'},0,'smg',sets[2]),null);
  const aim=images.find(img=>img.url.endsWith('echo_aim_smg_8.webp'));
  aim.onerror();
  finish();ensure();assert.equal(images.length,17);
  const updated=directionalArtMetrics(scene).snapshot();
  assert.equal(updated.loaded,16);assert.equal(updated.failed,1);assert.equal(updated.failures.network,1);assert.equal(updated.rgbaBytes,62*1024*1024);
  assert.equal(directionalIdlePose('echo',{frame:'idle'},0,sets[0],undefined,'smg').texture,'premium-idle-echo-smg');
  assert.equal(directionalAimPose('echo',{frame:'aim'},0,'smg',sets[2]),null);
  assert.equal(switchWeapon(echo.loadout,'secondary'),true);
  ensure();assert.equal(images.length,17);
  assert.equal(directionalAimPose('echo',{frame:'aim'},0,'pistol',sets[2]).texture,'premium-aim-echo-pistol');
  assert.equal(images.some(img=>img.url.includes('rifle')),false);
  for(const load of loaders)load(scene,'off',new Set(),squad,FakeImage)(squad);
  assert.equal(images.length,17);
 }finally{images.forEach(img=>img.onerror?.());}
});
test('malformed sheets and partial frame registration never enter the loaded set',()=>{
 const images=[],loaded=new Set(),removed=[];
 class FakeImage{constructor(){images.push(this);}set src(url){this.url=url;this.naturalWidth=1024;this.naturalHeight=512;}}
 const scene={textures:{addImage(){return {add(){return false;}};},remove(key){removed.push(key);}}};
 const squad=[{name:'Vega',loadout:makeLoadout()},{name:'Echo',loadout:makeLoadout()}];
 const ensure=loadDirectionalAim(scene,'/local',loaded,squad,FakeImage);
 try{
  images[0].naturalHeight=100;images[0].onload();
  images[1].onload();
  assert.equal(loaded.size,0);
  const stats=directionalArtMetrics(scene).snapshot();
  assert.equal(stats.rgbaBytes,0);assert.equal(stats.pending,0);assert.equal(stats.failed,2);
  assert.equal(stats.failures.dimensions,1);assert.equal(stats.failures.registration,1);
  assert.deepEqual(removed,['premium-aim-echo-pistol']);
  ensure(squad);assert.equal(images.length,2);
 }finally{images.forEach(img=>img.onerror?.());}
});
