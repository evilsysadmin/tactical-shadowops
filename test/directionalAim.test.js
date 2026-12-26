import test from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,activeWeapon,configureWeapon,makeLoadout,switchWeapon} from '../src/loadout.js';
import {actorPose} from '../src/sprites.js';
import {weaponPoseClass,directionalAimTargets,directionalAimPose,DEFAULT_AIM_SPRITE_BASE} from '../src/directionalAim.js';
test('every current armory weapon maps to its catalog family, not fire mode',()=>{
 for(const weapon of ARMORY)assert.equal(weaponPoseClass(weapon),({pistols:'pistol',smgs:'smg',shotguns:'rifle',rifles:'rifle'})[weapon.category]);
 assert.equal(weaponPoseClass({category:'rifles'}),'rifle');
 assert.equal(weaponPoseClass({category:'unknown'}),null);
 assert.equal(weaponPoseClass(null),null);
});
test('switching active slot changes the family without changing actor identity',()=>{
 const loadout=makeLoadout();
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.equal(weaponPoseClass(activeWeapon(loadout)),'smg');
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.equal(weaponPoseClass(activeWeapon(loadout)),'pistol');
 const loaded=new Set(['vega-pistol','vega-smg']);
 const pose={frame:'aim'};
 assert.equal(directionalAimPose('vega',pose,0,weaponPoseClass(activeWeapon(loadout)),loaded).texture,'premium-aim-vega-pistol');
 assert.equal(switchWeapon(loadout,'primary'),true);
 assert.equal(directionalAimPose('vega',pose,0,weaponPoseClass(activeWeapon(loadout)),loaded).texture,'premium-aim-vega-smg');
});
test('aim uses fixed body orientation, exact family, and never another family as authored fallback',()=>{
 const loaded=new Set(['vega-pistol','vega-rifle']);
 assert.deepEqual(directionalAimPose('vega',{frame:'aim'},-Math.PI/2,'pistol',loaded),{texture:'premium-aim-vega-pistol',frame:'n',rotation:0});
 assert.equal(directionalAimPose('vega',{frame:'aim'},0,'smg',loaded),null);
 assert.equal(directionalAimPose('vega',{frame:'aim'},0,null,loaded),null);
 assert.equal(directionalAimPose('echo',{frame:'aim'},0,'pistol',loaded),null);
 const actor={name:'Vega',hp:100};
 for(const pose of [actorPose(actor,0,false),actorPose(actor,0,true),actorPose({...actor,crouch:true},0,false,true),actorPose({...actor,hp:0},0,false,true)])assert.equal(directionalAimPose('vega',pose,0,'pistol',loaded),null);
});
test('six independent actor/family URLs and explicit opt-out',()=>{
 assert.deepEqual(directionalAimTargets(),[['vega','pistol'],['vega','smg'],['vega','rifle'],['echo','pistol'],['echo','smg'],['echo','rifle']].map(([key,f])=>({key:key+'-'+f,url:DEFAULT_AIM_SPRITE_BASE+'/'+key+'_aim_'+f+'_8.webp'})));
 assert.deepEqual(directionalAimTargets('off'),[]);
 assert.equal(directionalAimTargets('/local/')[0].url,'/local/vega_aim_pistol_8.webp');
});

test('ECHO uses exact active weapon family with independent fallback and unchanged pose precedence',()=>{
 const loadout=makeLoadout(),loaded=new Set(['echo-pistol','echo-smg','vega-rifle']);
 const actor={name:'Echo',hp:100,loadout};
 const pose=actorPose(actor,Math.PI,true,true);
 assert.equal(configureWeapon(loadout,'primary','mp5'),true);
 assert.deepEqual(directionalAimPose('echo',pose,Math.PI,weaponPoseClass(activeWeapon(loadout)),loaded),{texture:'premium-aim-echo-smg',frame:'w',rotation:0});
 assert.equal(switchWeapon(loadout,'secondary'),true);
 assert.equal(directionalAimPose('echo',pose,0,weaponPoseClass(activeWeapon(loadout)),loaded).texture,'premium-aim-echo-pistol');
 assert.equal(directionalAimPose('echo',pose,0,'smg',new Set(['vega-smg','echo-pistol'])),null);
 assert.deepEqual(directionalAimPose('echo',pose,0,'rifle',new Set(['echo-rifle'])),{texture:'premium-aim-echo-rifle',frame:'e',rotation:0});
 assert.equal(directionalAimPose('echo',pose,0,'rifle',new Set(['vega-rifle','echo-smg'])),null);
 assert.equal(directionalAimPose('guard',pose,0,'pistol',new Set(['guard-pistol'])),null);
 for(const frame of ['idle','walkA','crouchAim','down'])assert.equal(directionalAimPose('echo',{frame},0,'pistol',loaded),null);
});
