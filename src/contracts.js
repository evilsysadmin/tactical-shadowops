// A stable optional contract per operation, independent of play mode and actions.
const CONTRACTS=Object.freeze([
 {id:'silent-extraction',name:'Sin disparos',detail:'Completa la extracción sin efectuar ningún disparo.',eligible:(s,rough)=>!rough,fulfilled:(s,r)=>r.shots===0},
 {id:'standing-team',name:'Todos en pie',detail:'Completa la extracción con ambos operativos en pie.',eligible:()=>true,fulfilled:s=>s.agents.every(a=>a.hp>0&&!a.downed)},
 {id:'discreet-intel',name:'Inteligencia discreta',detail:'Asegura la inteligencia secundaria sin activar la alarma general.',eligible:s=>!!s.intel&&!!s.security?.alarms?.length,fulfilled:(s,r)=>r.intelSecured&&!r.alarm},
 {id:'pacifist',name:'Sin bajas',detail:'Completa la extracción sin disparar ni neutralizar vigilantes.',eligible:(s,rough)=>!rough&&s?.plan?.kind!=='hunt',fulfilled:(s,r)=>r.shots===0&&r.neutralized===0}
].map(Object.freeze));
// Nobody is asked to touch no one on a job that is about touching them.
export const wantsHarm=job=>!!(job?.showdown||job?.combat||job?.requiresNeutralized||job?.requiresDead||job?.requiresHeadshots);
export function missionContract(sim){
 const eligible=CONTRACTS.filter(c=>c.eligible(sim.state,sim.rough===true));
 const key=(sim.scenario||'black-envelope')+':'+(sim.operation?.code??0);
 let hash=0;for(const char of key)hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
 const {id,name,detail}=eligible[hash%eligible.length];
 return {id,name,detail};
}
export function contractOutcome(sim,report){
 if(!report)return null;
 const contract=missionContract(sim),rule=CONTRACTS.find(c=>c.id===contract.id);
 return {...contract,fulfilled:report.success===true&&rule.fulfilled(sim.state,report)===true};
}

// Bounded, versioned squad record; retries count as attempts, never extra awards.
export const CONTRACT_RECORD_KEY='tactical-shadowops:contracts:v1';
const validCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function sanitizeContractRecord(record){
 return Object.fromEntries(CONTRACTS.map(c=>{
  const row=record?.[c.id],attempts=validCount(row?.attempts);
  const fulfilled=Math.min(attempts,validCount(row?.fulfilled)),streak=Math.min(fulfilled,validCount(row?.streak));
  return [c.id,{attempts,fulfilled,streak,bestStreak:Math.min(fulfilled,Math.max(streak,validCount(row?.bestStreak)))}];
 }));
}
export function readContractRecord(storage){
 try{const data=JSON.parse(storage?.getItem(CONTRACT_RECORD_KEY)||'null');return sanitizeContractRecord(data?.version===1?data.record:null);}catch{return sanitizeContractRecord(null);}
}
export function writeContractRecord(storage,record){
 try{if(!storage)return false;storage.setItem(CONTRACT_RECORD_KEY,JSON.stringify({version:1,record:sanitizeContractRecord(record)}));return true;}catch{return false;}
}
export function recordContractOutcome(record,outcome){
 const next=sanitizeContractRecord(record),row=Object.hasOwn(next,outcome?.id)?next[outcome.id]:null;
 if(!row||typeof outcome.fulfilled!=='boolean'||row.attempts===Number.MAX_SAFE_INTEGER)return {record:next,first:false,collection:false};
 const before=contractRecordSummary(next).collection;
 const first=outcome.fulfilled&&row.fulfilled===0;
 row.attempts++;if(outcome.fulfilled){row.fulfilled++;row.streak++;row.bestStreak=Math.max(row.bestStreak,row.streak);}else row.streak=0;
 return {record:next,first,collection:!before&&contractRecordSummary(next).collection};
}
export function contractRecordSummary(record){
 const rows=Object.values(sanitizeContractRecord(record));
 const types=rows.filter(row=>row.fulfilled>0).length;
 return {types,totalTypes:CONTRACTS.length,collection:types===CONTRACTS.length};
}
// Fictional handlers assess the existing verified contract record. This is
// an assessment of performance, not a fabricated history of conversations.
const CONTACTS=Object.freeze({
 'silent-extraction':Object.freeze({name:'Sable',role:'Operaciones discretas'}),
 'standing-team':Object.freeze({name:'Atlas',role:'Coordinación de extracción'}),
 'discreet-intel':Object.freeze({name:'Cipher',role:'Análisis de inteligencia'}),
 pacifist:Object.freeze({name:'Iris',role:'Enlace diplomático'})
});
export function contractContact(record,id){
 if(!Object.hasOwn(CONTACTS,id))return null;
 const {attempts,fulfilled,streak}=sanitizeContractRecord(record)[id];
 const trust=attempts<3?'Sin evaluar':streak>=3?'De confianza':fulfilled/attempts<1/2?'Escéptico':'Prudente';
 return {...CONTACTS[id],trust,attempts,fulfilled};
}
// One contextual briefing message per handler. These are current requests,
// not invented past conversations or claims about specific mission events.
const CONTACT_BRIEFINGS=Object.freeze({
 'silent-extraction':Object.freeze({'Sin evaluar':'Prefiero resultados discretos. Cero disparos.','Escéptico':'Necesito discreción, no promesas.','Prudente':'Mantén el perfil bajo. El ruido no nos interesa.','De confianza':'Confío en vuestro criterio. Que nadie oiga esta operación.'}),
 'standing-team':Object.freeze({'Sin evaluar':'Mi prioridad es que regreséis los dos en pie.','Escéptico':'No me sirve una extracción que deje a alguien abatido.','Prudente':'Cuidaos mutuamente. Os quiero a ambos en pie.','De confianza':'Sé que podéis cuidar de vuestra escuadra. Regresad los dos.'}),
 'discreet-intel':Object.freeze({'Sin evaluar':'Recuperad la inteligencia secundaria sin alarma general.','Escéptico':'Los datos sirven de poco si la alarma compromete el encargo.','Prudente':'Necesito esos datos y una alarma en silencio.','De confianza':'Confío en vuestra discreción. Traedme esa inteligencia.'}),
 pacifist:Object.freeze({'Sin evaluar':'Quiero una extracción sin disparos ni bajas.','Escéptico':'El objetivo exige contención. Demostradla.','Prudente':'La contención importa tanto como completar el encargo.','De confianza':'Confío en vuestra contención. Que nadie quede fuera de combate.'})
});
export function contractContactBriefing(record,id){
 const contact=contractContact(record,id);
 return contact?CONTACT_BRIEFINGS[id][contact.trust]:null;
}
// The handler's trust requirement is transparent and based on committed
// consecutive contract successes, not total XP or unrelated missions.
export function contractTrustProgress(record,id){
 if(!Object.hasOwn(CONTACTS,id))return null;
 const row=sanitizeContractRecord(record)[id],required=3;
 const remaining=Math.max(0,required-row.streak);
 return {remaining,required,streak:Math.min(required,row.streak),unlocked:remaining===0};
}
// The advanced tier uses the same verified streak as ordinary reconnaissance.
export function contractAdvancedIntel(record,id){
 if(!Object.hasOwn(CONTACTS,id))return null;
 const streak=Math.min(5,sanitizeContractRecord(record)[id].streak);
 return {streak,required:5,unlocked:streak===5};
}
export function contractRecordLabel(record,id){
 const safe=sanitizeContractRecord(record),row=Object.hasOwn(safe,id)?safe[id]:{fulfilled:0,attempts:0,streak:0,bestStreak:0},summary=contractRecordSummary(safe);
 const contact=contractContact(safe,id);
 const progress=contractTrustProgress(safe,id);
 const advanced=contractAdvancedIntel(safe,id);
 const privilege=progress?(progress.unlocked?'Reconocimiento reservado disponible':'Reconocimiento reservado: '+progress.streak+'/'+progress.required+' contratos consecutivos'):'';
 const extra=progress?.unlocked?(advanced.unlocked?'Intel ampliada disponible':'Intel ampliada: '+advanced.streak+'/'+advanced.required+' consecutivos'):'';
 return 'Historial: '+row.fulfilled+'/'+row.attempts+' cumplidos · '+summary.types+'/'+summary.totalTypes+' tipos'+(summary.collection?' · Maestro de contratos':'')+(row.bestStreak?' · Racha: '+row.streak+' · Mejor: '+row.bestStreak:'')+(contact?' · Enlace: '+contact.name+' ('+contact.trust+') · «'+contractContactBriefing(safe,id)+'»':'')+(privilege?' · '+privilege:'')+(extra?' · '+extra:'');
}

// Debrief only: report a privilege transition on a genuinely committed result.
// No extra rewards or changes to the existing contact progression.
const CONTACT_DEBRIEF=Object.freeze({
 'silent-extraction':Object.freeze({yes:'Discreción acreditada. Bien hecho.',no:'El encargo exigía discreción. Tendremos que revisarlo.'}),
 'standing-team':Object.freeze({yes:'La escuadra ha regresado en pie. Eso cuenta.',no:'No se cumplió la condición de extracción. Revisad el operativo.'}),
 'discreet-intel':Object.freeze({yes:'Inteligencia asegurada según lo acordado.',no:'No se cumplió el encargo de inteligencia. Necesito mejores resultados.'}),
 pacifist:Object.freeze({yes:'La contención ha dado resultado.',no:'No se cumplió el compromiso de contención.'})
});
export function contractContactDebrief(before,after,outcome){
 const id=outcome?.id;
 if(!Object.hasOwn(CONTACTS,id)||typeof outcome.fulfilled!=='boolean')return '';
 const previous=sanitizeContractRecord(before)[id],current=sanitizeContractRecord(after)[id];
 if(current.attempts!==previous.attempts+1||current.fulfilled!==previous.fulfilled+(outcome.fulfilled?1:0)||current.streak!==(outcome.fulfilled?previous.streak+1:0))return '';
 const from=contractContact(before,id),to=contractContact(after,id);
 const transition=from.trust!==to.trust?' · Confianza: '+from.trust+' → '+to.trust:'';
 const unlocked=from.trust!=='De confianza'&&to.trust==='De confianza';
 const lost=from.trust==='De confianza'&&to.trust!=='De confianza';
 const advancedBefore=contractAdvancedIntel(before,id).unlocked,advancedAfter=contractAdvancedIntel(after,id).unlocked;
 const advanced=!advancedBefore&&advancedAfter?' · Inteligencia ampliada desbloqueada':advancedBefore&&!advancedAfter?' · Inteligencia ampliada suspendida':'';
 return to.name+' · «'+CONTACT_DEBRIEF[id][outcome.fulfilled?'yes':'no']+'»'+transition+(unlocked?' · Reconocimiento reservado desbloqueado':lost?' · Reconocimiento reservado suspendido':'')+advanced;
}
