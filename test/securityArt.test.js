import test from 'node:test';
import assert from 'node:assert/strict';
import {securityArtState,drawSecurityHardware} from '../src/securityArt.js';
test('status lights reflect existing simulation state',()=>{
 assert.equal(securityArtState('sensor',{active:false,alerted:true}).state,'off');
 assert.equal(securityArtState('sensor',{active:true,alerted:true}).state,'alert');
 assert.equal(securityArtState('sensor',{active:true}).state,'active');
 for(const k of ['terminal','computer','alarm','breaker']){
  assert.notDeepEqual(securityArtState(k,{hacked:false}),securityArtState(k,{hacked:true}));
 }
});
test('hardware uses distinct bounded silhouettes without mutating state',()=>{
 const device=Object.freeze({x:4,y:5,active:true,hacked:false});
 const signatures=[];
 for(const kind of ['sensor','terminal','computer','alarm','breaker','lock']){
  for(const S of [24,48,96]){
   const calls=[],g=new Proxy({},{get:(_,key)=>(...args)=>{assert.ok(args.every(Number.isFinite));if(key==='fillRect'){const [x,y,w,h]=args;assert.ok(w>0&&h>0&&x>=3.5*S&&y>=4.5*S&&x+w<=4.5*S&&y+h<=5.5*S);}calls.push([key,...args]);}});
   drawSecurityHardware(g,kind,device,S);assert.ok(calls.length>8);
   if(S===48)signatures.push(JSON.stringify(calls.filter(c=>c[0]!=='fillStyle')));
  }
 }
 assert.equal(new Set(signatures).size,6);
});
