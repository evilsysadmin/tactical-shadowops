import {maxHealth,detectionFactor,takedownNoiseFactor,medkitHealing,reviveHealing,reviveAp,SKILL_BASE} from './skills.js';
import {hackAp,hackSeconds} from './security.js';
import {NOISE} from './noise.js';
import {stealthMovementStance} from './turns.js';
import {aimedActionAp} from './aimedShot.js';
import {woundApThreshold} from './woundReadiness.js';
import {limbWords} from './limbWounds.js';
// Only display states derived from the actual simulation.
export function operativeState(a,mode){
 const hurt=a.hp>0?limbWords(a):[];const now=doing(a,mode);
 // With wounds to tell, standing by is not news.
 return [...(hurt.length&&['Listo','Sigilo'].includes(now)?[]:[now]),...hurt].join(' · ');
}
function doing(a,mode){
 if(a.hp<=0){
  if(!a.downed)return 'Caído';
  const left=Math.max(0,Math.ceil(a.bleed)),unit=mode==='turns'?(left===1?' turno':' turnos'):mode==='realtime'?' s':'';
  return (a.carriedBy!=null?'En rescate':'Abatido')+' · '+left+unit;
 }
 if(a.exposure>=1)return 'Detectado';
 if(a.carrying!=null)return 'Cargando compañero';
 if(a.hidden!=null)return 'Escondido';
 if(a.dragging!=null)return 'Arrastrando cuerpo';
 if(a.overwatch)return 'Overwatch';
 if(a.waiting)return 'En espera';
 if(a.target!=null)return 'Ataque';
 if(a.holdAt)return 'Rumbo a espera';
 if(a.exposure>.05)return 'Expuesto';
 if(a.disguised)return 'Disfrazado';
 if(a.route.length)return a.crouch?'Sigilo en marcha':'En marcha';
 return a.crouch?'Sigilo':'Listo';
}
export function doorLabel(doors){return !doors.length?'Puerta':doors.every(d=>d.open)?'Cerrar':doors.every(d=>!d.open)?'Abrir':'Puerta';}

// Describe the effective game rules, not independently maintained bonus tables.
const signedPercent=factor=>{const n=Math.round((factor-1)*100);return (n>0?'+':'')+n+'%';};
export function skillBenefit(id,skills){
 const n=skills?.[id]??SKILL_BASE;
 const detail={
  resistance:()=>maxHealth(skills)+' HP máx.'+(woundApThreshold(skills)===15?' · Heridas: −1 AP desde el 15% de salud':''),
  marksmanship:()=>((Math.round((Math.max(0,Math.min(100,n))-50)*.4)>=0?'+':'')+Math.round((Math.max(0,Math.min(100,n))-50)*.4)+' puntos de acierto')+(aimedActionAp(skills?.marksmanship)===2?' · Apuntar: 2 AP':''),
  stealth:()=>signedPercent(detectionFactor(skills))+' velocidad de detección · '+(NOISE.takedown*takedownNoiseFactor(skills)).toFixed(2)+' u ruido de derribo'+(stealthMovementStance(skills)==='trained-crouch'?' · Sigilo: 1,25 u/AP (salvo Fantasma y carga)':''),
  medicine:()=>medkitHealing(skills)+' HP botiquín · '+reviveHealing(skills)+' HP reanimación (antes del límite de salud)'+(reviveAp(skills)===1?' · Reanimar: 1 AP':''),
  intelligence:()=>hackAp(skills)+' AP o '+hackSeconds(skills).toFixed(2)+' s por hackeo sin tarjeta'
 }[id];
 return typeof detail==='function'?n+' · '+detail():String(n);
}

// Descriptive profiles, not classes: actual trained skills remain authoritative.
const SPECIALIZATIONS=Object.freeze([
 ['resistance','Resistencia'],['marksmanship','Tirador'],['stealth','Infiltración'],['medicine','Apoyo médico'],['intelligence','Sistemas']
]);
export function operativeSpecialization(skills){
 const trained=SPECIALIZATIONS.map(([id,label])=>({label,level:skills?.[id]})).filter(s=>Number.isFinite(s.level)&&s.level>=65);
 if(!trained.length)return 'Generalista';
 const highest=Math.max(...trained.map(s=>s.level));
 const leaders=trained.filter(s=>s.level===highest);
 return leaders.length>2?'Polivalente · '+highest:leaders.map(s=>s.label).join(' / ')+' · '+highest;
}

// Exposure is live; state.alert is the historical maximum for the debrief.
export function detectionParts(state){
 const current=Math.round(100*Math.max(0,...(state.agents||[]).filter(a=>a.hp>0&&!a.downed).map(a=>Math.min(1,Math.max(0,Number(a.exposure)||0)))));
 const alert=state.lockdown?'ALARMA GENERAL':(state.guards||[]).some(g=>g.hp>0&&['combat','suspect','investigate'].includes(g.mode))?'ALERTA ACTIVA':state.compromised?'CONTACTO REGISTRADO':'';
 return {detection:'Detección '+current+'%',alert};
}
export function detectionStatus(state){
 const {detection,alert}=detectionParts(state);
 return detection+(alert?' | '+alert:'');
}

// The field status line as tagged pieces. Joined with ' | ' it reads exactly
// as the old plain line; each layout can then show only what it has room for.
export function statusSegments({message,phase,seconds,state,demands=''}){
 const {detection,alert}=detectionParts(state);
 // Whose turn it is already stands in the phase: do not say it twice.
 const owner=/^Turno de (.+)\.$/.exec(message??'')?.[1];if(owner&&phase.includes(owner.toUpperCase()))message='';
 return [['message',message],['phase',phase],...(demands?[['demands',demands]]:[]),['time',seconds+' s'],['detection',detection],...(alert?[['alert',alert]]:[])];
}
export function renderStatusSegments(host,segments){
 const text=segments.map(([,t])=>t).join(' | ');
 if(host.textContent===text)return;
 const doc=host.ownerDocument;host.replaceChildren();
 segments.forEach(([kind,t],i)=>{
  if(i){const sep=doc.createElement('span');sep.className='status-sep';sep.setAttribute('aria-hidden','true');sep.textContent=' | ';host.append(sep);}
  const part=doc.createElement('span');part.className='status-'+kind;part.textContent=t;if(kind==='detection')part.dataset.calm=String(/ 0%$/.test(t));host.append(part);
 });
 host.dataset.alert=segments.find(([k])=>k==='alert')?.[1]?'on':'off';
}
