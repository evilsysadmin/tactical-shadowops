import test from 'node:test';
import assert from 'node:assert/strict';
import {contextObjectAt} from './contextObject.js';
import {contextDeviceOrder} from './contextDeviceOrder.js';
import {contextVentOrder} from './contextVentOrder.js';
const door={x:3,y:4,locked:true,open:false};
const terminal={x:1.5,y:2.5,hacked:false};
const sensor={x:7,y:8,active:true,alerted:false};
const sim={state:{security:{terminals:[terminal],sensors:[sensor]}},doorAt:(x,y)=>x===3&&y===4?door:null};
test('inspection reports actual door state and does not mutate it',()=>{
 assert.deepEqual(contextObjectAt(sim,3.5,4.5),{x:3.5,y:4.5,label:'Puerta · Cerradura electrónica'});
 assert.equal(contextObjectAt({...sim,doorAt:()=>({...door,locked:false,open:true})},3.5,4.5).label,'Puerta · Abierta');
 assert.equal(door.locked,true);
});
test('device inspection distinguishes actual security state',()=>{
 assert.equal(contextObjectAt(sim,1.5,2.5).label,'Terminal de seguridad · Activo');
 assert.equal(contextObjectAt({...sim,state:{security:{terminals:[{...terminal,hacked:true}]}}},1.5,2.5).label,'Terminal de seguridad · Comprometido');
 assert.equal(contextObjectAt(sim,7,8).label,'Sensor · Activo');
 assert.equal(contextObjectAt({...sim,state:{security:{sensors:[{...sensor,active:false,alerted:true}]}}},7,8).label,'Sensor · Desactivado');
});
test('inspection does not identify empty space or fabricate interactions',()=>{
 assert.equal(contextObjectAt(sim,0,0),null);
 assert.equal(contextObjectAt(sim,2.1,2.5),null);
});

test('vent hatch inspection identifies the local object without exposing remote destination',()=>{
 const entry={x:2,y:3,room:'Logística'},exit={x:8,y:9,room:'Archivo'};
 const world={...sim,state:{...sim.state,vents:[{id:'v1',ends:[entry,exit]}]}};
 assert.deepEqual(contextObjectAt(world,2.1,3),{x:2,y:3,label:'Conducto de ventilación',kind:'vent'});
 assert.equal(contextObjectAt(world,2.75,3),null);
});

test('inspection and orders share the same forgiving device and vent hit areas',()=>{
 const entry={x:5,y:6,room:'Logística'},exit={x:9,y:9,room:'Archivo'};
 const world={...sim,state:{...sim.state,vents:[{id:'v',ends:[entry,exit]}]},previewHack:()=>null,previewVent:()=>null};
 for(const [x,y] of [[2.03,2.5],[7.5,8],[5.65,6]]){
  const target=contextObjectAt(world,x,y);assert.ok(target);
  assert.ok(target.kind==='vent'?contextVentOrder(world,0,x,y):contextDeviceOrder(world,0,x,y));
 }
 assert.equal(contextObjectAt(world,2.1,2.5),null);assert.equal(contextDeviceOrder(world,0,2.1,2.5),null);
 assert.equal(contextObjectAt(world,5.75,6),null);assert.equal(contextVentOrder(world,0,5.75,6),null);
});
test('overlapping vent does not override the primary hardware selected by the radial',()=>{
 const world={...sim,state:{...sim.state,vents:[{id:'v',ends:[{x:1.9,y:2.5},{x:8,y:9}]}]},previewHack:()=>null};
 assert.match(contextObjectAt(world,1.9,2.5).label,/Terminal de seguridad/);
 assert.equal(contextDeviceOrder(world,0,1.9,2.5).id,'hack-device');
});
