import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crewFrames,crewGuardPose,crewArtKey,crewArtKeys,crewLook,crewIdleTargets,idleKeysForSquad,loadDirectionalIdle} from '../src/directionalIdle.js';
import {STREET_ENEMY_PROFILES,CREW_ENEMY_PROFILES,ENEMY_PROFILES} from '../src/enemyProfiles.js';

test('every profile outside the elite detail has its own bundled 4x2 sheet; professionals keep the uniform',()=>{
 const urls=new Map(crewIdleTargets('art/enemies').map(t=>[t.key,t.url]));
 for(const {id} of [...STREET_ENEMY_PROFILES,...CREW_ENEMY_PROFILES])for(const key of crewArtKeys(id)){
  const file=readFileSync(new URL('../public/'+urls.get(key),import.meta.url));
  assert.equal(file.toString('latin1',8,12),'WEBP',id);
  assert.equal(file.toString('latin1',12,16),'VP8X',id+' keeps transparency');
  assert.deepEqual([file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1],[1024,512],id);
 }
 for(const [key,url] of urls)if(key.endsWith('_down')){
  const file=readFileSync(new URL('../public/'+url,import.meta.url));
  assert.equal(file.toString('latin1',8,16),'WEBPVP8X',key);assert.deepEqual([file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1],[256,256],key);
 }
 assert.equal([...urls.keys()].filter(k=>k.endsWith('_down')).length*3,[...urls.keys()].filter(k=>!k.endsWith('_fire')&&!k.endsWith('_gait')).length,'every look can lie down and take cover');
 for(const {id} of ENEMY_PROFILES)assert.equal(crewArtKey(id),null);
 for(const id of [undefined,null,'unknown','__proto__'])assert.equal(crewArtKey(id),null);
});
test('a street enemy keeps its clothes standing, falling and on the floor',()=>{
 const loaded=new Set(['street_thug']),texture='premium-idle-street_thug';
 assert.deepEqual(crewGuardPose('thug',Math.PI/2,loaded),{texture,frame:'s',rotation:0});
 assert.deepEqual(crewGuardPose('thug',0,loaded,{down:true,fall:.5}),{texture,frame:'e',rotation:Math.PI/4});
 assert.deepEqual(crewGuardPose('thug',0,loaded,{down:true}),{texture,frame:'e',rotation:Math.PI/2});
 assert.equal(crewGuardPose('lieutenant',0,loaded),null,'missing sheet falls back');
 assert.equal(crewGuardPose('veteran',0,loaded),null);
});
test('street sheets load only with a crew on the map and respect the opt-out',()=>{
 assert.ok(![...idleKeysForSquad([{profile:{id:'patrol'}}])].some(k=>k.includes('street')||k==='soldier'));
 assert.ok(idleKeysForSquad([{profile:{id:'thug'}}]).has('street_thug'));
 const images=[];class FakeImage{constructor(){images.push(this);}set src(url){this.url=url;}}
 loadDirectionalIdle({textures:{}},'off',new Set(),[{profile:{id:'thug'}}],FakeImage);
 assert.equal(images.length,0);
});
test('a fallen rival uses the lying drawing, mirrored to the side they faced',()=>{
 const loaded=new Set(['street_thug','street_thug_down']),texture='premium-idle-street_thug_down';
 assert.deepEqual(crewGuardPose('thug',0,loaded,{down:true}),{texture,frame:'down',rotation:0,flip:false});
 assert.equal(crewGuardPose('thug',Math.PI,loaded,{down:true}).flip,true);
 assert.equal(crewGuardPose('thug',0,loaded,{down:true,fall:.3}).texture,'premium-idle-street_thug','still tipping over');
 assert.equal(crewGuardPose('thug',0,loaded,{down:true,fall:.8}).texture,texture);
 assert.ok(idleKeysForSquad([{profile:{id:'thug'}}]).has('street_thug_down'));
 assert.equal(crewFrames(256,256).length,1);assert.equal(crewFrames(1024,512).length,8);assert.equal(crewFrames(512,512),null);
});
test('colleagues get different looks, always the same ones, and fall back to the first',()=>{
 const crew=['thug','biker','thug','thug','thug'].map(id=>({profile:{id}})),keys=crewArtKeys('thug'),all=new Set(keys);
 assert.deepEqual(crew.map(g=>crewLook(crew,g)),[0,0,1,2,3]);
 const worn=look=>crewGuardPose('thug',0,all,{look}).texture;
 assert.equal(new Set([0,1,2].map(worn)).size,3);assert.equal(worn(3),worn(0));
 assert.equal(crewGuardPose('thug',0,new Set([keys[0]]),{look:1}).texture,'premium-idle-'+keys[0]);
 assert.equal(crewLook(crew,{profile:{id:'thug'}}),0);assert.deepEqual(crewArtKeys('patrol'),[]);
});
