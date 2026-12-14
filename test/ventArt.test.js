import test from 'node:test';
import assert from 'node:assert/strict';
import {ventEndpointRole,drawVentHatch} from '../src/ventArt.js';
const entry=Object.freeze({x:2.5,y:3.5}),exit=Object.freeze({x:5.5,y:6.5});
test('only an approved simulation preview marks its exact endpoints',()=>{
 assert.equal(ventEndpointRole(entry,null),null);
 assert.equal(ventEndpointRole(entry,{ok:false,entry,exit}),null);
 const p={ok:true,entry,exit};
 assert.equal(ventEndpointRole(entry,p),'entry');assert.equal(ventEndpointRole(exit,p),'exit');
 assert.equal(ventEndpointRole({x:2.6,y:3.5},p),null);
});
test('vent hatch art stays inside endpoint tile and distinguishes roles at several scales',()=>{
 const trace=(S,role)=>{const calls=[],g=new Proxy({},{get:(_,key)=>(...args)=>{assert.ok(args.every(Number.isFinite));if(key==='fillRect'||key==='strokeRect'){const [x,y,w,h]=args;assert.ok(w>0&&h>0&&x>=2*S&&y>=3*S&&x+w<=3*S&&y+h<=4*S);}calls.push([key,...args]);}});drawVentHatch(g,entry,S,role);return calls;};
 for(const S of [24,48,96]){
  const a=trace(S,null),b=trace(S,'entry'),c=trace(S,'exit');
  assert.ok(a.length>20);assert.notDeepEqual(a,b);assert.notDeepEqual(b,c);
 }
});
