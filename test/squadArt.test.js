import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {SQUAD_ART,squadArtTargets,squadFrames,squadPose,squadWeapon,squadGrip,squadArtKey,squadKeys,portraitUrl} from '../src/squadArt.js';
import {actorPose} from '../src/sprites.js';
import {makeLoadout,configureWeapon} from '../src/loadout.js';

const all=new Set(squadArtTargets('').map(t=>t.key));
test('every crew sheet ships with the game',()=>{
 assert.equal(squadArtTargets('').length,SQUAD_ART.length*4);
 for(const {url} of squadArtTargets('public/art/crew'))assert.equal(existsSync(new URL('../'+url,import.meta.url)),true,url);
 assert.equal(squadFrames(2048,1024).length,8);assert.equal(squadFrames(1536,3072).length,32);assert.equal(squadFrames(2048,2048).length,64);
 assert.deepEqual(squadFrames(512,512),[{name:'down',x:0,y:0,w:512,h:512}]);
});
test('a hired mercenary keeps their own figure and photo in either seat',()=>{
 for(const name of ['Vega','Echo'])assert.equal(squadArtKey({name,serviceId:'merc-brick'}),'brick');
 assert.equal(squadArtKey({name:'Vega'}),'vega');assert.equal(squadArtKey({name:'Echo',serviceId:'op-echo-2'}),'echo');
 assert.deepEqual([...squadKeys([{name:'Vega',serviceId:'merc-lince'},{name:'Echo'}])].filter(k=>/-(idle|stance)$/.test(k)),['lince-idle','echo-stance']);
 for(const key of SQUAD_ART)if(portraitUrl(key))assert.equal(existsSync(new URL('../'+portraitUrl(key,'public/art/crew'),import.meta.url)),true,key);
 assert.equal(portraitUrl('vega'),null);
});
test('one person keeps the same art standing, walking, crouching, aiming and down',()=>{
 const a={name:'Vega',hp:100,stride:.375},art=(p,moving=false,shooting=false)=>squadPose('lince',actorPose(p,Math.PI,moving,shooting),Math.PI,p.stride,all,{down:p.hp===0});
 assert.deepEqual([art(a).texture,art(a).frame],['premium-crew-lince-idle','w']);
 assert.deepEqual([art(a,true).texture,art(a,true).frame],['premium-crew-lince-walk','w-3']);
 assert.equal(art(a,false,true).texture,'premium-crew-lince-idle');
 for(const moving of [false,true])assert.deepEqual([art({...a,crouch:true},moving).texture,art({...a,crouch:true},moving).crouched],['premium-crew-lince-crouch',true]);
 assert.deepEqual(art({...a,hp:0}),{texture:'premium-crew-lince-down',frame:'down',rotation:0,flip:true});
});
test('someone falling tips over and then lies down',()=>{
 const pose={frame:'idle'};
 assert.ok(squadPose('echo',pose,0,0,all,{fall:.3}).rotation>0);
 assert.equal(squadPose('echo',pose,0,0,all,{fall:.6}).frame,'down');
});
test('older art stands in for recruits and until a sheet loads',()=>{
 assert.equal(squadPose('vega',{frame:'idle'},0,0,new Set()),null);
 assert.equal(squadPose('guard',{frame:'idle'},0,0,all),null);
});
test('the hand shows the weapon really carried, raised only to aim',()=>{
 const a={name:'Vega',hp:100,loadout:makeLoadout()};
 assert.equal(configureWeapon(a.loadout,'primary','mp5'),true);
 const low=squadWeapon(a,{frame:'idle'});
 assert.ok(low.frame);assert.equal(low.raised,false);
 assert.equal(squadWeapon(a,{frame:'crouchAim'}).raised,true);
 for(const busy of [{hp:0},{downed:true},{hack:{}},{dragging:0}])assert.equal(squadWeapon({...a,...busy},{frame:'idle'}),null);
 assert.ok(squadGrip({pistol:true,raised:false},0,false).x>0&&squadGrip({pistol:true,raised:false},Math.PI,false).x<0);
 assert.ok(squadGrip(low,0,true).y>squadGrip(low,0,false).y);
 assert.equal(squadWeapon({name:'Vega',hp:100},{frame:'idle'}),null);
});
