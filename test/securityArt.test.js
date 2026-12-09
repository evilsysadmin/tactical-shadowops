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


test('jam countdown uses three bounded pips and distinguishes temporary from permanent shutdown',()=>{
 const draw=rounds=>{const pips=[];let color;const g=new Proxy({},{get:(_,key)=>(...args)=>{if(key==='fillStyle')color=args[0];if(key==='fillRect'&&args[1]===5*48-11&&args[2]===4)pips.push(color);}});drawSecurityHardware(g,'sensor',{x:4,y:5,active:true,jamRounds:rounds},48);return pips;};
 const full=draw(3),one=draw(1);assert.equal(full.length,3);assert.equal(one.length,3);assert.ok(full.every(c=>c===full[0]));assert.equal(one[0],full[0]);assert.notEqual(one[1],full[0]);assert.equal(one[1],one[2]);assert.equal(draw(0).length,0);
 assert.equal(securityArtState('sensor',{active:true,jamRounds:2}).state,'jammed');assert.equal(securityArtState('sensor',{active:false,jamRounds:2}).state,'off');assert.equal(securityArtState('sensor',{active:false,destroyed:true,jamRounds:2}).state,'destroyed');
});
