import test from 'node:test';
import assert from 'node:assert/strict';
import {drawAgentRoute,routeVisual} from './routeVisual.js';
const recorder=()=>{const calls=[];const gfx=Object.fromEntries(['lineStyle','lineBetween','strokeCircle','strokeRect'].map(key=>[key,(...args)=>calls.push([key,...args])]));return {gfx,calls};};
const agent={x:1,y:2,route:[{x:2,y:2},{x:2,y:3}],waypoints:[],holdAt:null};

test('selected paths are visually stronger without changing geometry',()=>{
 const a=recorder(),b=recorder();
 drawAgentRoute(a.gfx,agent,true,10);drawAgentRoute(b.gfx,agent,false,10);
 assert.ok(routeVisual(true).alpha>routeVisual(false).alpha);
 assert.ok(routeVisual(true).width>routeVisual(false).width);
 for(const c of [a.calls,b.calls]){
  assert.deepEqual(c.filter(x=>x[0]==='lineBetween'),[['lineBetween',10,20,20,20],['lineBetween',20,20,20,30]]);
  assert.equal(c.filter(x=>x[0]==='strokeCircle').length,1);
 }
});
test('avoid duplicate destination marker and preserve wait marker on unselected units',()=>{
 const {gfx,calls}=recorder();
 drawAgentRoute(gfx,{...agent,waypoints:[{x:2,y:3}],holdAt:{x:2,y:3}},false,10);
 assert.equal(calls.filter(x=>x[0]==='strokeCircle').length,1);
 assert.deepEqual(calls.at(-1),['strokeRect',13,23,14,14]);
});
test('empty routes do not create imaginary destinations',()=>{
 const {gfx,calls}=recorder();
 drawAgentRoute(gfx,{...agent,route:[]},true,10);
 assert.equal(calls.length,1);
});
