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
 assert.equal(cmd.ok,true);assert.equal(cmd.label,'Usar');assert.equal(cmd.detail,'Hackear terminal · 3 AP');assert.equal(cmd.run(),true);
 sim.previewHack=()=>({ok:true,kind:'terminal',target:'t2',ap:3});
 assert.equal(cmd.run(),false);assert.equal(calls,1);
 assert.equal(contextDeviceOrder(sim,0,1.5,2.5).ok,false);
});
test('door commands honor reachability, occupancy and electronic lock',()=>{
 const {sim,door}=fixture();
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).label,'Usar');
 sim.canReachDoor=()=>false;assert.equal(contextDeviceOrder(sim,0,3.5,4.5).ok,false);
 door.open=true;sim.canReachDoor=()=>true;sim.state.agents.push({x:3.5,y:4.5});
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).detail,'Cerrar puerta · Puerta ocupada');
 door.open=false;door.locked=true;
 sim.previewHack=()=>({ok:true,kind:'lock',target:'3,4',keycard:true,ap:1});
 assert.equal(contextDeviceOrder(sim,0,3.5,4.5).detail,'Desbloquear cerradura · Tarjeta de acceso · 1 AP');
});
test('completed devices and empty space do not permit actions',()=>{
 const {sim,terminal}=fixture();terminal.hacked=true;
 assert.equal(contextDeviceOrder(sim,0,1.5,2.5).ok,false);
 assert.equal(contextDeviceOrder(sim,0,0,0),null);
});

test('all interactable security hardware exposes one generic Use action with specific effect and blocker',()=>{
 const {sim}=fixture();
 for(const [group,kind,effect] of [['terminals','terminal','Hackear terminal'],['computers','computer','Descargar patrullas'],['alarms','alarm','Desactivar alarma'],['breakers','breaker','Cortar electricidad']]){
  const item={id:'device',x:2,y:2,hacked:false};sim.state.security={[group]:[item]};
  sim.previewHack=()=>({ok:false,kind,target:item.id,ap:3,reason:'budget'});
  const cmd=contextDeviceOrder(sim,0,2,2);assert.equal(cmd.label,'Usar');assert.equal(cmd.effect,effect);assert.equal(cmd.detail,effect+' · AP insuficientes');assert.equal(cmd.ok,false);assert.equal(cmd.run(),false);
  sim.previewHack=()=>({ok:true,kind,target:item.id,ap:3});assert.equal(contextDeviceOrder(sim,0,2,2).detail,effect+' · 3 AP');
 }
});

test('Use passes the pointed device identity through preview and commit, rather than selecting nearest',()=>{
 const {sim}=fixture();const seen=[];
 sim.state.security.breakers=[{id:'b1',x:2.4,y:2.5,hacked:false}];
 sim.previewHack=(index,target)=>{seen.push(['preview',index,target]);return {ok:true,kind:target.kind,target:target.target,ap:3};};
 sim.hack=(index,target)=>{seen.push(['commit',index,target]);return true;};
 const cmd=contextDeviceOrder(sim,0,2.4,2.5);assert.equal(cmd.ok,true);assert.equal(cmd.run(),true);
 assert.deepEqual(seen,[['preview',0,{kind:'breaker',target:'b1'}],['preview',0,{kind:'breaker',target:'b1'}],['commit',0,{kind:'breaker',target:'b1'}]]);
});


test('camera Use targets the exact sensor and reports its disabled state',()=>{
 const {sim}=fixture();const camera={id:'cam',x:5.5,y:5.5,active:true};sim.state.security.sensors=[camera];
 const requested={kind:'sensor',target:'cam'};
 sim.previewHack=(i,t)=>{assert.deepEqual(t,requested);return {ok:true,kind:'sensor',target:'cam',ap:3};};
 sim.hack=(i,t)=>{assert.deepEqual(t,requested);camera.active=false;return true;};
 const cmd=contextDeviceOrder(sim,0,5.5,5.5);assert.equal(cmd.label,'Usar');assert.equal(cmd.detail,'Desactivar cámara · 3 AP');assert.equal(cmd.run(),true);
 const disabled=contextDeviceOrder(sim,0,5.5,5.5);assert.equal(disabled.ok,false);assert.equal(disabled.detail,'Desactivar cámara · Ya desactivado');assert.equal(disabled.run(),false);
});


test('camera contextual attack shares the exact target and is separate from Use',()=>{
 const {sim}=fixture();const c={id:'cam',x:5.5,y:5.5,active:true};sim.state.security.sensors=[c];
 sim.previewCameraShot=(i,id)=>{assert.equal(id,c.id);return {ok:true,ap:2};};sim.shootCamera=(i,id)=>id===c.id;
 const cmd=contextDeviceOrder(sim,0,c.x,c.y);assert.equal(cmd.attack.label,'Disparar cámara');assert.equal(cmd.attack.ok,true);assert.equal(cmd.attack.run(),true);assert.equal(cmd.label,'Usar');
});

test('door Use cannot reverse its advertised effect if a door changes while the radial is open',()=>{
 const {sim,door}=fixture();let calls=0;sim.interactDoor=()=>{calls++;return true;};
 const open=contextDeviceOrder(sim,0,3.5,4.5);assert.equal(open.effect,'Abrir puerta');
 door.open=true;assert.equal(open.run(),false);assert.equal(calls,0);
 const close=contextDeviceOrder(sim,0,3.5,4.5);assert.equal(close.effect,'Cerrar puerta');
 sim.state.guards.push({x:3.5,y:4.5});assert.equal(close.run(),false);assert.equal(calls,0);
 sim.state.guards=[];assert.equal(close.run(),true);assert.equal(calls,1);
 door.open=false;const lockedLater=contextDeviceOrder(sim,0,3.5,4.5);
 door.locked=true;assert.equal(lockedLater.run(),false);assert.equal(calls,1);
});
test('door Use rechecks reach after opening the context menu',()=>{
 const {sim}=fixture();let calls=0;sim.interactDoor=()=>{calls++;return true;};
 const cmd=contextDeviceOrder(sim,0,3.5,4.5);assert.equal(cmd.ok,true);
 sim.canReachDoor=()=>false;assert.equal(cmd.run(),false);assert.equal(calls,0);
});
