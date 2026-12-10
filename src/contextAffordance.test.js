import test from 'node:test';
import assert from 'node:assert/strict';
import {contextAffordance,drawContextAffordance} from './contextAffordance.js';
const agent={x:1,y:2},terminal={id:'t1',x:1.5,y:2.5,hacked:false},sensor={id:'cam',x:7,y:8,active:true};
const fixture=()=>({state:{agents:[agent],guards:[],mode:'turns',security:{terminals:[terminal],sensors:[sensor]}},selection:()=>[agent],doorAt:()=>null,previewHack:()=>({ok:true,kind:'terminal',target:'t1',ap:3})});
test('highlight uses current availability rather than guessed reach',()=>{
 const sim=fixture();
 assert.equal(contextAffordance(sim,1.5,2.5).command,'Usar');
 sim.previewHack=()=>({ok:false,kind:'terminal',target:'t1',reason:'budget'});
 assert.equal(contextAffordance(sim,1.5,2.5).command,null);
 assert.equal(contextAffordance(sim,7,8).command,null);
 assert.equal(contextAffordance(sim,0,0),null);
});
test('draws four compact corner brackets without filling the map',()=>{
 const calls=[],gfx={lineStyle:(...a)=>calls.push(a),lineBetween:(...a)=>calls.push(a)};
 drawContextAffordance(gfx,{x:2,y:3,color:0x89e5d6},10);
 assert.deepEqual(calls[0],[1.5,0x89e5d6,.85]);
 assert.equal(calls.length,9);
});

test('vent highlight is green only for the matching usable entrance and never executes an order',()=>{
 const sim=fixture(),entry={x:2,y:3,room:'Logística'},exit={x:8,y:9,room:'Archivo'};
 sim.state.vents=[{id:'v1',ends:[entry,exit]}];
 sim.crawl=()=>{throw new Error('inspection must not commit');};
 sim.previewVent=()=>({vent:'v1',entry,exit,ap:2,ok:true});
 const active=contextAffordance(sim,2,3);assert.equal(active.command,'Usar');assert.equal(active.color,0x89e5d6);
 assert.equal(contextAffordance(sim,8,9).command,null);
 sim.previewVent=()=>({vent:'v1',entry,exit,ap:2,ok:false,reason:'budget'});
 const blocked=contextAffordance(sim,2,3);assert.equal(blocked.command,null);assert.equal(blocked.color,0xa2b4b9);
});

test('camera highlight follows available exact-target actions rather than obsolete inspection-only rule',()=>{
 const sim=fixture();sim.previewHack=(i,t)=>{assert.deepEqual(t,{kind:'sensor',target:'cam'});return {ok:true,kind:'sensor',target:'cam',ap:3};};
 sim.hack=sim.shootCamera=sim.jamCamera=()=>{throw new Error('inspection must not commit');};
 assert.equal(contextAffordance(sim,7,8).command,'Usar');
 sim.previewHack=()=>({ok:false,reason:'none'});
 sim.previewCameraJam=(i,id)=>{assert.equal(id,'cam');return {ok:true,ap:2,rounds:3,left:1};};
 assert.equal(contextAffordance(sim,7,8).command,'Inhibir cámara');
 sim.previewCameraJam=()=>({ok:false,reason:'empty'});
 sim.previewCameraShot=(i,id)=>{assert.equal(id,'cam');return {ok:true,ap:2};};
 assert.equal(contextAffordance(sim,7,8).command,'Disparar cámara');
 sim.previewCameraShot=()=>({ok:false,reason:'range'});
 const blocked=contextAffordance(sim,7,8);assert.equal(blocked.command,null);assert.equal(blocked.color,0xa2b4b9);
});

test('door hover previews the clicked door, not a nearby device inside the centered hit region',()=>{
 const sim=fixture(),door={x:3,y:4,open:false,locked:false};
 sim.doorAt=(x,y)=>x===3&&y===4?door:null;
 sim.state.security.terminals=[{...terminal,x:3.05,y:4.5}];
 sim.previewHack=()=>{throw new Error('hover must not retarget to terminal');};
 sim.canReachDoor=()=>true;
 const hover=contextAffordance(sim,3.9,4.5);
 assert.equal(hover.label,'Puerta · Cerrada');assert.equal(hover.command,'Usar');
});
