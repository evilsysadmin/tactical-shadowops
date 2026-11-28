import test from 'node:test';import assert from 'node:assert/strict';import {operativeState,doorLabel} from '../src/hud.js';import {MAP,makeSim} from '../src/sim.js';
test('operative states follow actual movement, stealth, waiting and health',()=>{const s=makeSim(MAP),a=s.state.agents[0];assert.equal(operativeState(a),'Listo');s.toggleCrouch();assert.equal(operativeState(a),'Sigilo');s.order(5.5,1.5);assert.equal(operativeState(a),'Sigilo en marcha');s.hold();assert.equal(operativeState(a),'Rumbo a espera');a.waiting=true;assert.equal(operativeState(a),'En espera');a.exposure=1;assert.equal(operativeState(a),'Detectado');a.hp=0;assert.equal(operativeState(a),'Caído');});
test('door availability matches simulation interaction without mutating state',()=>{const s=makeSim(MAP),a=s.state.agents[0];assert.equal(s.canReachDoor(10,4),false);Object.assign(a,{x:9.5,y:4.5});const before=JSON.stringify(s.state);assert.equal(s.canReachDoor(10,4),true);assert.equal(JSON.stringify(s.state),before);assert.equal(doorLabel([s.doorAt(10,4)]),'Abrir');assert.ok(s.interactDoor(10,4));assert.equal(doorLabel([s.doorAt(10,4)]),'Cerrar');assert.equal(doorLabel([]),'Puerta');});

test('operative HUD identifies real hide and rescue states including index zero',()=>{
 const a=makeSim(MAP).state.agents[0];
 assert.equal(operativeState({...a,hidden:0,crouch:true},'turns'),'Escondido');
 assert.equal(operativeState({...a,dragging:0,crouch:true},'turns'),'Arrastrando cuerpo');
 assert.equal(operativeState({...a,carrying:0,crouch:true},'turns'),'Cargando compañero');
 assert.equal(operativeState({...a,carrying:0,exposure:1},'turns'),'Detectado');
});
test('downed countdown uses the active mode and distinguishes being carried',()=>{
 const a={hp:0,downed:true,bleed:3};
 assert.equal(operativeState(a,'turns'),'Abatido · 3 turnos');
 assert.equal(operativeState({...a,bleed:1},'turns'),'Abatido · 1 turno');
 assert.equal(operativeState({...a,bleed:10.1,carriedBy:0},'realtime'),'En rescate · 11 s');
 assert.equal(operativeState({...a,downed:false},'turns'),'Caído');
});
