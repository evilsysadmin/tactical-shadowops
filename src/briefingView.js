import {weaponDefinition} from './loadout.js';
export function briefingSummary(sim){
 const o=sim.operation,s=sim.state;
 return {operation:o.label,scenario:sim.operation.label==='Almacén industrial'?'warehouse-v1':'black-envelope',objective:'Recupera el expediente en '+o.room+' y extrae a la escuadra.',intel:'Extracción: '+o.exitRoom+' · Vigilancia: '+o.guardCount+' · '+(s.mode==='turns'?'Turnos':'Tiempo real'),optional:s.intel?'Objetivo opcional: inteligencia secundaria en '+s.intel.room+'.':'',kits:s.agents.map(a=>[weaponDefinition(a.loadout.slots.primary.weapon)?.name||'Sin principal',weaponDefinition(a.loadout.slots.secondary.weapon)?.name||'Sin secundaria'].join(' · ')),consumables:s.agents.map(a=>'Botiquines: '+a.loadout.medkits)};
}
export function createBriefingView(el){
 let lastPhase=null,lastSummary='';
 const put=(id,value)=>{const node=el(id);if(node.textContent!==value)node.textContent=value;};
 return {refresh(sim,phase){
  if(lastPhase!==phase){lastPhase=phase;const deployed=phase==='deployed';el('predeployment-screen').hidden=deployed;el('mission-selection').hidden=phase!=='selection';el('mission-briefing').hidden=phase!=='briefing';el('dossier-tab-armory').hidden=phase!=='briefing';const shell=document.querySelector('.ops-shell');shell.inert=!deployed;shell.setAttribute('aria-hidden',String(!deployed));document.body.dataset.deployment=phase;if(deployed){el('combat-mode-anchor').after(el('mode-menu'));el('combat-settings-anchor').after(el('operation-settings'));}else{el('setup-mode').append(el('mode-menu'));el('setup-settings').append(el('operation-settings'));}window.scrollTo(0,0);}
  if(phase==='deployed')return;
  const summary=briefingSummary(sim),signature=JSON.stringify(summary);if(signature===lastSummary)return;lastSummary=signature;
  put('selected-operation','Operación seleccionada: '+summary.operation);put('briefing-operation','Operación '+summary.operation);el('select-black-envelope').setAttribute('aria-pressed',String(summary.scenario==='black-envelope'));el('select-warehouse').setAttribute('aria-pressed',String(summary.scenario==='warehouse-v1'));put('briefing-objective',summary.objective);put('briefing-intel',summary.intel);put('briefing-optional',summary.optional);el('briefing-optional').hidden=!summary.optional;summary.kits.forEach((kit,i)=>put('briefing-kit-'+i,kit));summary.consumables.forEach((items,i)=>put('briefing-consumables-'+i,items));
 }};
}
