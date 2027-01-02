import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {heldWeapon,heldPose,heldMuzzle,heldFrame,heldFrames} from '../src/heldWeapon.js';
import {createEnemyProfile} from '../src/enemyProfiles.js';
const armed=(id,extra={})=>({hp:100,mode:'patrol',inventory:{equipment:[{group:'weapons',id,quantity:1}]},...extra});
test('long guns are always in the hands; a pistol only once its owner is roused',()=>{
 assert.deepEqual(heldWeapon(armed('r870')),{frame:'r870',raised:false});
 assert.equal(heldWeapon(armed('sidearm')),null);
 for(const extra of [{alerted:true},{engaged:true},{haltWarning:true},{mode:'combat'},{mode:'suspect'}])assert.deepEqual(heldWeapon(armed('sidearm',extra)),{frame:'sidearm',raised:true});
});
test('nobody down, surrendered or unarmed shows a weapon',()=>{
 for(const extra of [{hp:0},{surrendered:true},{mode:'subdued'}])assert.equal(heldWeapon(armed('r870',{alerted:true,...extra})),null);
 assert.equal(heldWeapon({hp:100,alerted:true}),null);assert.equal(heldWeapon(armed('r870',{inventory:{equipment:[]}})),null);
});
test('every weapon a crew can carry is in the sheet',()=>{
 assert.ok(existsSync(new URL('../public/art/enemies/held-weapons.webp',import.meta.url)));
 assert.equal(heldFrames(520,1020).length,81);assert.equal(heldFrames(512,240),null);
 for(const tier of ['street','bikers','professional','warband'])for(let seed=1;seed<40;seed++)for(let i=0;i<8;i++)for(const role of ['baseline','reinforcement']){
  const id=createEnemyProfile(i,{tier,seed,role})?.inventory.equipment.find(e=>e.group==='weapons')?.id;if(id)assert.ok(heldFrame(id),tier+' '+id);
 }
});
test('the weapon points where its owner looks and is never upside down',()=>{
 const east=heldPose(0,56,true),west=heldPose(Math.PI,56,true),north=heldPose(-Math.PI/2,56,true),south=heldPose(Math.PI/2,56,true);
 assert.ok(east.x>0&&!east.flip&&Math.abs(east.rotation)<.01);assert.ok(west.x<0&&west.flip);
 assert.ok(north.behind&&!south.behind);assert.ok(south.scaleX<east.scaleX);assert.ok(heldPose(0,56,false).rotation>.3,'carried low when calm');
});

test('the flash anchor follows the actual barrel and mirrors with the weapon',()=>{
 const east=heldMuzzle('glock17',heldPose(0,56,true),.78,100,100),west=heldMuzzle('glock17',heldPose(Math.PI,56,true),.78,100,100);
 assert.ok(east.x>100&&west.x<100);assert.ok(Math.abs(east.x+west.x-200)<1e-8);assert.ok(Math.abs(east.y-west.y)<1e-8);
 assert.ok(heldMuzzle('r870',heldPose(0,56,true),.95,100,100).x>east.x);
 assert.equal(heldMuzzle('unknown',heldPose(0,56,true),1,0,0),null);
});
