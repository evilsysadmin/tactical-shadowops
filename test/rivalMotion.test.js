import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crewGuardPose,crewIdleTargets} from '../src/directionalIdle.js';
import {rivalFireFrames,RIVAL_FIRE_KEYS,rivalMotionFrames,rivalMotionPose,rousedRival,RIVAL_CYCLE} from '../src/rivalMotion.js';
import {heldInMotion} from '../src/heldWeapon.js';
const cell=(angle,o)=>rivalMotionPose('t',angle,o).frame;
test('every armed rival ships one sheet with walk, run and stances in eight headings',()=>{
 const frames=rivalMotionFrames(3072,2304);assert.equal(frames.length,192);assert.equal(new Set(frames.map(f=>f.x+','+f.y)).size,192);assert.equal(rivalMotionFrames(1024,512),null);
 const sheets=crewIdleTargets('public/art/enemies').filter(t=>t.key.endsWith('_motion'));assert.equal(sheets.length,33);
 for(const t of sheets){const f=readFileSync(new URL('../'+t.url,import.meta.url));assert.deepEqual([f.readUIntLE(24,3)+1,f.readUIntLE(27,3)+1],[3072,2304],t.key);}
});
test('a patrol strolls, a roused rival runs, and the steps follow the ground covered',()=>{
 assert.equal(cell(0,{moving:true,stride:0}),'walk-e-0');assert.equal(cell(0,{moving:true,running:true,stride:.81}),'run-e-4');
 assert.equal(cell(0,{moving:true,stride:RIVAL_CYCLE.walk*1.51}),'walk-e-4');assert.equal(rousedRival({mode:'patrol'}),false);assert.equal(rousedRival({mode:'combat'}),true);
});
test('they aim, kick, stagger and shoot from a knee behind cover',()=>{
 assert.equal(cell(0,{}),'stance-e-0');assert.equal(cell(0,{aiming:true}),'stance-e-1');assert.equal(cell(0,{aiming:true,fx:{shooting:true,recoil:1}}),'stance-e-2');
 assert.equal(cell(Math.PI/2,{fx:{hit:1}}),'stance-s-3');assert.equal(cell(0,{low:true}),'stance-e-4');assert.equal(cell(0,{low:true,aiming:true}),'stance-e-5');
 assert.equal(cell(0,{low:true,aiming:true,fx:{shooting:true,recoil:1}}),'stance-e-6');assert.equal(cell(0,{low:true,fx:{dropping:true}}),'stance-e-7');
});
test('the weapon follows the hand and goes up with the arms; bodies keep the lying drawing',()=>{
 const loaded=new Set(['street_thug','street_thug_down','street_thug_motion']),motion={aiming:true};
 const up=crewGuardPose('thug',0,loaded,{motion}),down=crewGuardPose('thug',0,loaded,{motion:{}});
 assert.ok(up.raised&&!down.raised&&up.hand.y<down.hand.y&&up.hand.x>0);
 assert.match(crewGuardPose('thug',0,loaded,{motion,down:true}).texture,/_down$/);
 assert.equal(crewGuardPose('thug',0,new Set(['street_thug']),{motion}).texture,'premium-idle-street_thug','the old drawing until the sheet arrives');
 const guard={hp:100,mode:'combat',inventory:{equipment:[{group:'weapons',id:'tt33',quantity:1}]}};assert.equal(heldInMotion(guard,true).held.raised,true);assert.equal(heldInMotion({...guard,hp:0},true),null);
});

test('street rivals aim and recover from a shot with the selected appearance, and retain wounds and fallback stances',()=>{
 assert.equal(rivalFireFrames(1280,1280).length,64);
 for(const key of RIVAL_FIRE_KEYS){
  const art=(fx,low=false,armed=true)=>rivalMotionPose('default',0,{aiming:true,armed,low,fx,fireKey:key,fireTexture:'premium-idle-'+key+'_fire'});
  assert.deepEqual([1,.65,.3,0].map(recoil=>art({shooting:true,recoil}).frame),['e-0','e-1','e-2','e-3']);
  assert.deepEqual([1,.65,.3,0].map(recoil=>art({shooting:true,recoil},true).frame),['e-4','e-5','e-6','e-7']);
  assert.equal(art({}).frame,'e-3');assert.equal(art({},true).frame,'e-7');
  assert.equal(art({hit:.8}).frame,'stance-e-3');assert.equal(art({},false,false).texture,'default');
  assert.ok(art({shooting:true,recoil:.65}).hand);
 }
 const files=new Set(['street_thug','street_thug_motion','street_thug_fire','street_thug_b','street_thug_b_motion','street_thug_b_fire']);
 assert.equal(crewGuardPose('thug',0,files,{look:1,motion:{aiming:true,armed:true}}).texture,'premium-idle-street_thug_b_fire');
 files.delete('street_thug_b_fire');
 assert.equal(crewGuardPose('thug',0,files,{look:1,motion:{aiming:true,armed:true}}).texture,'premium-idle-street_thug_b_motion');
});
