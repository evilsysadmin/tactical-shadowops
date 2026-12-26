import test from 'node:test';import assert from 'node:assert/strict';import {operativeState,doorLabel,skillBenefit,operativeSpecialization} from '../src/hud.js';import {MAP,makeSim} from '../src/sim.js';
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

test('skill dossier shows effective baseline and trained benefits from real rule functions',()=>{
 const base=makeSim(MAP).state.agents[0].skills;
 assert.equal(skillBenefit('resistance',base),'50 · 100 HP máx.');
 assert.equal(skillBenefit('marksmanship',base),'50 · +0 puntos de acierto');
 assert.match(skillBenefit('stealth',base),/0%.*1\.60 u/);
 assert.match(skillBenefit('medicine',base),/30 HP botiquín · 35 HP reanimación/);
 assert.match(skillBenefit('intelligence',base),/3 AP o 2\.40 s/);
 const vet={resistance:80,marksmanship:80,stealth:80,medicine:80,intelligence:80};
 assert.equal(skillBenefit('resistance',vet),'80 · 130 HP máx. · Heridas: −1 AP desde el 15% de salud');
 assert.equal(skillBenefit('marksmanship',vet),'80 · +12 puntos de acierto · Apuntar: 2 AP');
 assert.match(skillBenefit('stealth',vet),/-12%.*1\.12 u/);
 assert.match(skillBenefit('medicine',vet),/36 HP botiquín · 41 HP reanimación/);
 assert.match(skillBenefit('intelligence',vet),/1 AP o 1\.85 s/);
});

test('operative specialization follows trained skills, without arbitrary tie breaking',()=>{
 assert.equal(operativeSpecialization({}), 'Generalista');
 assert.equal(operativeSpecialization({stealth:64}), 'Generalista');
 assert.equal(operativeSpecialization({stealth:65,medicine:60}), 'Infiltración · 65');
 assert.equal(operativeSpecialization({stealth:80,medicine:81}), 'Apoyo médico · 81');
 assert.equal(operativeSpecialization({marksmanship:80,stealth:80}), 'Tirador / Infiltración · 80');
 assert.equal(operativeSpecialization({marksmanship:85,stealth:85,medicine:85}), 'Polivalente · 85');
 assert.equal(operativeSpecialization({stealth:'80',medicine:NaN}), 'Generalista');
});
