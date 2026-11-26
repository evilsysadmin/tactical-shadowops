import {weaponDefinition} from './loadout.js';
import {operativeCareer,rankFor} from './career.js';
import {SKILLS} from './skills.js';
// Known security systems and each operative's service standing, from actual state.
function securityIntel(s){
 const sensors=s.security?.sensors?.length||0,terminals=s.security?.terminals||[],computers=s.security?.computers||[],locks=s.security?.locks?.length||0;
 if(!sensors&&!terminals.length&&!computers.length&&!locks&&!s.security?.alarms?.length)return '';
 const rooms=list=>[...new Set(list.map(t=>t.room))].join(', ');
 const parts=[];if(sensors)parts.push(sensors+(sensors===1?' sensor':' sensores')+' de movimiento');if(terminals.length)parts.push('terminal de control en '+rooms(terminals));if(computers.length)parts.push('ordenador con rutas de patrulla en '+rooms(computers));if(locks)parts.push(locks+(locks===1?' cerradura electrónica':' cerraduras electrónicas'));const alarms=s.security?.alarms||[];if(alarms.length)parts.push('panel de alarma en '+rooms(alarms));
 return 'Seguridad: '+parts.join(' · ')+' (Terminal · F).';
}
function serviceLine(a,career){
 const rank=rankFor(operativeCareer(career,a.name).xp),best=SKILLS.reduce((top,s)=>(a.skills?.[s.id]??50)>(a.skills?.[top.id]??50)?s:top,SKILLS[0]),value=a.skills?.[best.id]??50;
 return rank.name+' · '+a.maxHp+' HP'+(value>50?' · '+best.name+' '+value:'')+(a.perks?.length?' · '+a.perks.length+(a.perks.length===1?' perk':' perks'):'');
}
export function briefingSummary(sim,career={}){
 const o=sim.operation,s=sim.state;
 return {operation:o.label,scenario:sim.scenario||'black-envelope',objective:'Recupera el expediente en '+o.room+' y extrae a la escuadra.',intel:'Extracción: '+o.exitRoom+' · Vigilancia: '+o.guardCount+' · '+(s.mode==='turns'?'Turnos':'Tiempo real'),optional:s.intel?'Objetivo opcional: inteligencia secundaria en '+s.intel.room+'.':'',security:securityIntel(s),service:s.agents.map(a=>serviceLine(a,career)),kits:s.agents.map(a=>[weaponDefinition(a.loadout.slots.primary.weapon)?.name||'Sin principal',weaponDefinition(a.loadout.slots.secondary.weapon)?.name||'Sin secundaria'].join(' · '))};
}
export function createBriefingView(el){
 let lastPhase=null,lastSummary='';
 const put=(id,value)=>{const node=el(id);if(node.textContent!==value)node.textContent=value;};
 return {refresh(sim,phase,career={}){
  if(lastPhase!==phase){lastPhase=phase;const deployed=phase==='deployed';el('predeployment-screen').hidden=deployed;el('mission-selection').hidden=phase!=='selection';el('mission-briefing').hidden=phase!=='briefing';el('dossier-tab-armory').hidden=phase!=='briefing';const shell=document.querySelector('.ops-shell');shell.inert=!deployed;shell.setAttribute('aria-hidden',String(!deployed));document.body.dataset.deployment=phase;if(deployed){el('combat-mode-anchor').after(el('mode-menu'));el('combat-settings-anchor').after(el('operation-settings'));}else{el('setup-mode').append(el('mode-menu'));el('setup-settings').append(el('operation-settings'));}window.scrollTo(0,0);}
  if(phase==='deployed')return;
  const summary=briefingSummary(sim,career),signature=JSON.stringify(summary);if(signature===lastSummary)return;lastSummary=signature;
  put('selected-operation','Operación seleccionada: '+summary.operation);put('briefing-operation','Operación '+summary.operation);for(const button of document.querySelectorAll('[data-scenario-option]'))button.setAttribute('aria-pressed',String(button.dataset.scenarioOption===summary.scenario));put('briefing-objective',summary.objective);put('briefing-intel',summary.intel);put('briefing-optional',summary.optional);el('briefing-optional').hidden=!summary.optional;summary.kits.forEach((kit,i)=>put('briefing-kit-'+i,kit));summary.service.forEach((line,i)=>put('briefing-service-'+i,line));put('briefing-security',summary.security);el('briefing-security').hidden=!summary.security;
 }};
}
