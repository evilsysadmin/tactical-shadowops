import {weaponDefinition} from './loadout.js';
export function briefingSummary(sim){
 const o=sim.operation,s=sim.state;
 return {objective:'Recupera el expediente en '+o.room+' y extrae a la escuadra.',intel:'Extracción: '+o.exitRoom+' · Vigilancia: '+o.guardCount+' · '+(s.mode==='turns'?'Turnos':'Tiempo real'),optional:s.intel?'Objetivo opcional: inteligencia secundaria en '+s.intel.room+'.':'',kits:s.agents.map(a=>[weaponDefinition(a.loadout.slots.primary.weapon)?.name||'Sin principal',weaponDefinition(a.loadout.slots.secondary.weapon)?.name||'Sin secundaria'].join(' · '))};
}
export function createBriefingView(el){
 let lastPhase=null,lastSummary='';
 const put=(id,value)=>{const node=el(id);if(node.textContent!==value)node.textContent=value;};
 return {refresh(sim,briefing){
  if(lastPhase!==briefing){lastPhase=briefing;el('mission-briefing').hidden=!briefing;el('dossier-tab-armory').hidden=!briefing;document.body.dataset.deployment=briefing?'briefing':'deployed';}
  if(!briefing)return;
  const summary=briefingSummary(sim),signature=JSON.stringify(summary);if(signature===lastSummary)return;lastSummary=signature;
  put('briefing-objective',summary.objective);put('briefing-intel',summary.intel);put('briefing-optional',summary.optional);el('briefing-optional').hidden=!summary.optional;summary.kits.forEach((kit,i)=>put('briefing-kit-'+i,kit));
 }};
}
