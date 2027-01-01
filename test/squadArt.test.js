import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {SQUAD_ART,squadArtTargets,squadFrames,squadPose,squadWeapon,squadArtKey,squadKeys,portraitUrl} from '../src/squadArt.js';
import {actorPose} from '../src/sprites.js';
import {FIRE_CREW} from '../src/crewMotion.js';
import {makeLoadout,configureWeapon} from '../src/loadout.js';

const all=new Set(squadArtTargets('').map(t=>t.key));
test('every crew sheet ships with the game',()=>{
 assert.equal(squadArtTargets('').length,SQUAD_ART.length*4+FIRE_CREW.length);
 for(const {url} of squadArtTargets('public/art/crew'))assert.equal(existsSync(new URL('../'+url,import.meta.url)),true,url);
 assert.equal(squadFrames(2048,2048).length,64);assert.equal(squadFrames(2048,1024),null);
 assert.deepEqual(squadFrames(512,512),[{name:'down',x:0,y:0,w:512,h:512}]);
});
test('a hired mercenary keeps their own figure and photo in either seat',()=>{
 for(const name of ['Vega','Echo'])assert.equal(squadArtKey({name,serviceId:'merc-brick'}),'brick');
 assert.equal(squadArtKey({name:'Vega'}),'vega');assert.equal(squadArtKey({name:'Echo',serviceId:'op-echo-2'}),'echo');
 assert.deepEqual([...squadKeys([{name:'Vega',serviceId:'merc-lince'},{name:'Echo'}])].filter(k=>k.endsWith('-stance')),['lince-stance','echo-stance']);
 for(const key of SQUAD_ART)if(portraitUrl(key))assert.equal(existsSync(new URL('../'+portraitUrl(key,'public/art/crew'),import.meta.url)),true,key);
 assert.equal(portraitUrl('vega'),null);
});
test('one person keeps the same art standing, walking, crouching, aiming and down',()=>{
 const a={name:'Vega',hp:100,stride:.375},art=(p,moving=false,shooting=false)=>squadPose('lince',actorPose(p,Math.PI,moving,shooting),Math.PI,p.stride,all,{down:p.hp===0});
 assert.deepEqual([art(a).texture,art(a).frame],['premium-crew-lince-stance','w-0']);
 assert.deepEqual([art(a,true).texture,art(a,true).frame],['premium-crew-lince-run','w-1']);
 assert.deepEqual([art(a,false,true).texture,art(a,false,true).frame],['premium-crew-lince-fire','w-3']);
 for(const [moving,sheet] of [[false,'stance'],[true,'sneak']])assert.deepEqual([art({...a,crouch:true},moving).texture,art({...a,crouch:true},moving).crouched],['premium-crew-lince-'+sheet,true]);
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
 assert.equal(squadWeapon({name:'Vega',hp:100},{frame:'idle'}),null);
});
