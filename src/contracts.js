// A stable optional contract per operation, independent of play mode and actions.
const CONTRACTS=Object.freeze([
 {id:'silent-extraction',name:'Sin disparos',detail:'Completa la extracción sin efectuar ningún disparo.',eligible:()=>true,fulfilled:(s,r)=>r.shots===0},
 {id:'standing-team',name:'Todos en pie',detail:'Completa la extracción con ambos operativos en pie.',eligible:()=>true,fulfilled:s=>s.agents.every(a=>a.hp>0&&!a.downed)},
 {id:'discreet-intel',name:'Inteligencia discreta',detail:'Asegura la inteligencia secundaria sin activar la alarma general.',eligible:s=>!!s.intel&&!!s.security?.alarms?.length,fulfilled:(s,r)=>r.intelSecured&&!r.alarm},
 {id:'pacifist',name:'Sin bajas',detail:'Completa la extracción sin disparar ni neutralizar vigilantes.',eligible:()=>true,fulfilled:(s,r)=>r.shots===0&&r.neutralized===0}
].map(Object.freeze));
export function missionContract(sim){
 const eligible=CONTRACTS.filter(c=>c.eligible(sim.state));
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
export function contractRecordLabel(record,id){
 const safe=sanitizeContractRecord(record),row=Object.hasOwn(safe,id)?safe[id]:{fulfilled:0,attempts:0,streak:0,bestStreak:0},summary=contractRecordSummary(safe);
 const contact=contractContact(safe,id);
 return 'Historial: '+row.fulfilled+'/'+row.attempts+' cumplidos · '+summary.types+'/'+summary.totalTypes+' tipos'+(summary.collection?' · Maestro de contratos':'')+(row.bestStreak?' · Racha: '+row.streak+' · Mejor: '+row.bestStreak:'')+(contact?' · Enlace: '+contact.name+' ('+contact.trust+')':'');
}
