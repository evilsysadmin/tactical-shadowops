import test from 'node:test';
import assert from 'node:assert/strict';
import {contextDeviceOrder} from './contextDeviceOrder.js';
function fixture(){
 const door={x:3,y:4,open:false,locked:false};
 const terminal={id:'t1',x:1.5,y:2.5,hacked:false};
 const sim={state:{mode:'turns',security:{terminals:[terminal]},agents:[],guards:[]},doorAt:(x,y)=>x===3&&y===4?door:null,canReachDoor:()=>true,interactDoor:()=>true,previewHack:()=>({ok:true,kind:'terminal',target:'t1',ap:3}),hack:()=>true};
 return {sim,door,terminal};
}
test('contextual terminal commands use the matching existing hack preview',()=>{
 const {sim}=fixture();let calls=0;sim.hack=()=>{calls++;return true;};
 const cmd=contextDeviceOrder(sim,0,1.5,2.5);
 assert.equal(cmd.ok,true);assert.equal(cmd.detail,'3 AP');assert.equal(cmd.run(),true);
 sim.previewHack=()=>({ok:true,kind:'terminal',target:'t2',ap:3});
 assert.equal(cmd.run(),false);assert.equal(calls,1);
 assert.equal(contextDeviceOrder(sim,0,1.5,2.5).ok,false);
});
test('door commands honor reachability, occupancy and electronic lock',()=>{
 const {sim,door}=fixture();
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).label,'Abrir puerta');
 sim.canReachDoor=()=>false;assert.equal(contextDeviceOrder(sim,0,3.5,4.5).ok,false);
 door.open=true;sim.canReachDoor=()=>true;sim.state.agents.push({x:3.5,y:4.5});
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).detail,'Puerta ocupada');
 door.open=false;door.locked=true;
 sim.previewHack=()=>({ok:true,kind:'lock',target:'3,4',keycard:true,ap:1});
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).detail,'Tarjeta de acceso · 1 AP');
});
test('completed devices and empty space do not permit actions',()=>{
 const {sim,terminal}=fixture();terminal.hacked=true;
 assert.equal(contextDeviceOrder(sim,0,1.5,2.5).ok,false);
 assert.equal(contextDeviceOrder(sim,0,0,0),null);
});
