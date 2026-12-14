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
 const segments=[['lineBetween',10,20,20,20],['lineBetween',20,20,20,30]];
 const selectedLines=a.calls.filter(x=>x[0]==='lineBetween');
 assert.deepEqual(b.calls.filter(x=>x[0]==='lineBetween'),segments);
 assert.deepEqual(selectedLines.slice(0,4),[...segments,...segments],'underlay and main line follow the identical committed path');
 assert.equal(selectedLines.length,8,'two directional chevrons, no extra route segments');
 for(const [index,tip] of [[4,[15,20]],[6,[20,25]]]){
  assert.deepEqual(selectedLines[index].slice(3),tip);
  assert.deepEqual(selectedLines[index+1].slice(1,3),tip);
 }
 assert.deepEqual(a.calls.filter(x=>x[0]==='strokeCircle'),[['strokeCircle',20,30,5],['strokeCircle',20,30,8]]);
 assert.deepEqual(b.calls.filter(x=>x[0]==='strokeCircle'),[['strokeCircle',20,30,4]]);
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
