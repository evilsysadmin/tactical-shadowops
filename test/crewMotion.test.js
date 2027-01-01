import test from 'node:test';
import assert from 'node:assert/strict';
import {MOTION_CYCLE,MOTION_SHEETS,STANCES,FIRE_CREW,makePostures,motionCell,motionFrames,motionHand,motionPhase,motionPose} from '../src/crewMotion.js';
import {SQUAD_ART} from '../src/squadArt.js';
import {MOVE_SPEED} from '../src/noise.js';
const loaded=new Set(SQUAD_ART.flatMap(k=>Object.keys(MOTION_SHEETS).map(s=>k+'-'+s)));
test('a whole cycle has eight different drawings, at a pace the eye can follow',()=>{
 for(const kind of ['run','sneak']){
  const seen=Array.from({length:8},(_,i)=>motionPhase(kind,MOTION_CYCLE[kind]*(i+.5)/8));assert.deepEqual(seen,[0,1,2,3,4,5,6,7]);
  const perSecond=MOVE_SPEED[kind]/MOTION_CYCLE[kind];assert.ok(perSecond>.8&&perSecond<2,kind+' '+perSecond);
 }
 assert.equal(motionPhase('run',NaN),0);assert.equal(motionFrames(2048,2048).length,64);assert.equal(motionFrames(2048,1024),null);
});
test('fighting has its own drawings: aim, kick, stagger and getting down',()=>{
 const name=(frame,fx)=>{const c=motionCell({frame},0,fx);return c.sheet==='stance'?STANCES[c.col]:c.sheet;};
 assert.equal(name('idle'),'idle');assert.equal(name('walkA'),'run');assert.equal(name('sneakB'),'sneak');assert.equal(name('crouch'),'crouch');
 assert.equal(name('aim'),'aim');assert.equal(name('aim',{shooting:true,recoil:.9}),'fire');assert.equal(name('aim',{shooting:true,recoil:.1}),'aim');
 assert.equal(name('crouchAim'),'crouchaim');assert.equal(name('crouchAim',{shooting:true,recoil:1}),'crouchfire');
 assert.equal(name('idle',{hit:.8}),'hit');assert.equal(name('crouch',{hit:.8}),'crouch');assert.equal(name('crouch',{dropping:true}),'half');assert.equal(name('idle',{dropping:true}),'half');
});
test('the weapon goes where the drawn hand is',()=>{
 const cell=motionCell({frame:'aim'},0);
 for(const key of SQUAD_ART){
  const east=motionHand(key,cell,0),west=motionHand(key,cell,Math.PI);assert.ok(east.x>.1&&west.x<-.1,key);
  assert.ok(motionHand(key,motionCell({frame:'idle'},0),0).y>east.y,'it hangs lower when nobody is aiming');
  for(const sheet of Object.keys(MOTION_SHEETS))for(let d=0;d<8;d++)for(let col=0;col<8;col++){const h=motionHand(key,{sheet,col},d*Math.PI/4);assert.ok(Math.abs(h.x)<.5&&Math.abs(h.y)<.5);}
 }
 assert.equal(motionHand('guard',cell,0),null);
});
test('nobody is drawn with half their sheets',()=>{
 assert.equal(motionPose('vega',{frame:'walkA'},0,.9,loaded).frame,'e-4');
 assert.equal(motionPose('vega',{frame:'walkA'},0,.9,new Set(['vega-run'])),null);assert.equal(motionPose('guard',{frame:'idle'},0,0,loaded),null);
});
test('getting down and up passes through halfway once',()=>{
 const at=makePostures(),a={};
 assert.equal(at(a,false,1),false);assert.equal(at(a,true,1.1),true);assert.equal(at(a,true,1.2),true);assert.equal(at(a,true,1.4),false);
 assert.equal(at(a,false,2),true);assert.equal(at(a,true,3,true),false,'nothing extra with reduced motion');
});
test('operatives recover through four directional firing cells, with an optional art fallback',()=>{
 const ready=new Set([...loaded,...FIRE_CREW.map(key=>key+'-fire')]);
 for(const key of FIRE_CREW)for(const [pose,offset] of [['aim',0],['crouchAim',4]]){
  const frames=[1,.65,.3,0].map(recoil=>motionPose(key,{frame:pose},Math.PI,0,ready,{shooting:true,recoil}));
  assert.deepEqual(frames.map(f=>f.frame),[0,1,2,3].map(c=>'w-'+(c+offset)));
  assert.ok(frames.every(f=>f.texture==='premium-crew-'+key+'-fire'&&f.hand));
  assert.equal(motionPose(key,{frame:pose},Math.PI,0,ready,{}).frame,'w-'+(offset+3));
  assert.equal(motionPose(key,{frame:pose},0,0,loaded,{shooting:true,recoil:1}).texture,'premium-crew-'+key+'-stance');
  assert.equal(motionPose(key,{frame:pose},0,0,ready,{shooting:true,recoil:1,reduced:true}).texture,'premium-crew-'+key+'-stance');
 }
});
