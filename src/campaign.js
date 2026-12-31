import {campaignServiceIdentity} from './campaignIdentity.js';
import {sanitizeCampaignSupplies,captureCampaignSupplies,applyCampaignSupplies,previewCampaignSupplies,campaignMedkitCandidates} from './campaignSupplies.js';
import {sanitizeCampaignWounds,captureCampaignWounds,campaignMedicalPreview} from './campaignMedical.js';
// One bounded, local campaign. Advancement requires a real successful report
// for the current stage and scenario; ordinary missions never count.
export const CAMPAIGN_ID='black-ledger';
export const CAMPAIGN_KEY='tactical-shadowops:campaign:black-ledger:v1';
export const CAMPAIGN_STAGES=Object.freeze([
 Object.freeze({scenario:'lab-v1',name:'Helix',brief:'Un aviso anónimo sitúa el origen de Black Ledger en Helix. Recuperad el expediente del laboratorio y buscad cualquier copia que identifique a quien financia las pruebas.'}),
 Object.freeze({scenario:'bank-v1',name:'Banco Aurelia',brief:'Lo recuperado en Helix apunta al Banco Aurelia. Necesitamos el expediente de custodia y sus anexos: los pagos pueden identificar la ruta por la que sale el material.'}),
 Object.freeze({scenario:'consulate-v1',name:'El Consulado',brief:'Los pagos del Banco Aurelia se mueven bajo cubierta diplomática. El Consulado guarda los nombres y los pasaportes a medio hacer. Recuperad el expediente del Despacho: que nadie note la visita.'}),
 Object.freeze({scenario:'rail-yard-v1',name:'La ruta de carga',brief:'Los nombres del Consulado delatan una ruta de mercancía que no existe sobre el papel. El patio de trenes registra los movimientos reales. Defended el transmisor hasta que envíe la lista de vagones.'}),
 Object.freeze({scenario:'docks-v1',name:'Muelle 9',brief:'La ruta de carga termina en Muelle 9. Recuperad el manifiesto final y las comunicaciones de Radio. Habrá que decidir en manos de quién dejamos las pruebas.'})
]);
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const EVIDENCE_STATES=['secured','missed','unavailable'];
const RECIPIENTS=Object.freeze({cipher:'Cipher · Investigación reservada',iris:'Iris · Vía diplomática'});
const FOLLOWUPS=Object.freeze({
 cipher:Object.freeze({scenario:'hotel-v1',name:'Ecos de Meridian',brief:'Cipher solicita recuperar un expediente de seguimiento en el Hotel Meridian.'}),
 iris:Object.freeze({scenario:'consulate-v1',name:'Canal reservado',brief:'Iris solicita recuperar el expediente del Consulado por la vía diplomática.'})
});
export function sanitizeCampaign(value){
 let unlocked=true;
 const stages=CAMPAIGN_STAGES.map((_,i)=>{
  const row=unlocked&&Array.isArray(value)?value[i]:null,attempts=count(row?.attempts);
  const completed=attempts>0&&row?.completed===true;
  unlocked=completed;
  return {attempts,completed,score:completed?count(row?.score):0,wounds:completed?sanitizeCampaignWounds(row?.wounds):{},supplies:completed?sanitizeCampaignSupplies(row?.supplies):{},...(completed&&EVIDENCE_STATES.includes(row?.evidence)?{evidence:row.evidence}:{})};
 });
 const last=stages.at(-1),recipient=value?.[CAMPAIGN_STAGES.length-1]?.recipient;
 if(last.completed&&stages.some(row=>row.evidence==='secured')&&Object.hasOwn(RECIPIENTS,recipient)){
  last.recipient=recipient;
  const row=value[CAMPAIGN_STAGES.length-1]?.followup,attempts=count(row?.attempts);
  if(attempts){const completed=row.completed===true;last.followup={attempts,completed,score:completed?count(row.score):0};}
 }
 return stages;
}
export function nextCampaignStage(record){
 const index=sanitizeCampaign(record).findIndex(row=>!row.completed);
 return index<0?null:index;
}
export function resolveCampaignStage(id,raw,scenario){
 if(id!==CAMPAIGN_ID||typeof raw!=='string'||! /^\d+$/.test(raw))return null;
 const stage=Number(raw);
 return CAMPAIGN_STAGES[stage]?.scenario===scenario?stage:null;
}
export function recordCampaignOutcome(record,stage,scenario,report,agents){
 const next=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage!==nextCampaignStage(next)||CAMPAIGN_STAGES[stage]?.scenario!==scenario||typeof report?.success!=='boolean')return {record:next,accepted:false,advanced:false};
 const row=next[stage];if(row.attempts===Number.MAX_SAFE_INTEGER)return {record:next,accepted:false,advanced:false};
 row.attempts++;row.completed=report.success;row.score=report.success?count(report.score):0;row.wounds=captureCampaignWounds(agents,report)||{};row.supplies=captureCampaignSupplies(agents,report);
 if(report.success&&report.intelAvailable===false)row.evidence='unavailable';
 else if(report.success&&report.intelAvailable===true&&typeof report.intelSecured==='boolean')row.evidence=report.intelSecured?'secured':'missed';
 return {record:next,accepted:true,advanced:report.success};
}
// Evidence from completed stages only. Legacy missing facts stay unknown.
export function campaignEvidenceSummary(record){
 const completed=sanitizeCampaign(record).filter(row=>row.completed);
 const secured=completed.filter(row=>row.evidence==='secured').length;
 const missed=completed.filter(row=>row.evidence==='missed').length;
 const unknown=completed.filter(row=>!row.evidence).length;
 return {secured,missed,unknown,available:secured+missed,complete:completed.length===CAMPAIGN_STAGES.length};
}
export function campaignEvidenceLabel(record){
 const e=campaignEvidenceSummary(record);
 if(!e.available&&!e.unknown)return '';
 const progress='Pruebas secundarias: '+e.secured+'/'+e.available+(e.unknown?' · '+e.unknown+' etapa(s) sin registro':'');
 const quality=e.complete&&!e.unknown&&e.available?' · '+(e.missed?'Expediente parcial':'Expediente íntegro'):'';
 const epilogue=campaignEpilogue(record);
 const awards=campaignDistinctions(record);
 return progress+quality+(epilogue?' · '+epilogue:'')+(awards.length?' · Distinciones: '+awards.map(a=>a.name).join(', '):'');
}
// The evidence handoff is a campaign-specific, irreversible narrative decision.
// No relationship points are fabricated from contracts that were not played.
export function campaignHandoff(record){
 const safe=sanitizeCampaign(record),last=safe.at(-1);
 if(!last.completed||!safe.some(row=>row.evidence==='secured'))return null;
 const recipient=last.recipient??null;
 return {recipient,label:recipient?RECIPIENTS[recipient]:null};
}
export function chooseCampaignHandoff(record,recipient){
 const safe=sanitizeCampaign(record),handoff=campaignHandoff(safe);
 if(!handoff||handoff.recipient||!Object.hasOwn(RECIPIENTS,recipient))return {record:safe,accepted:false};
 safe.at(-1).recipient=recipient;
 return {record:safe,accepted:true};
}
// Branch operations reuse authored maps, but only the chosen recipient's
// explicit follow-up context can advance this separate campaign record.
export function campaignFollowup(record){
 const safe=sanitizeCampaign(record),last=safe.at(-1),recipient=last.recipient;
 if(!recipient)return null;
 return {recipient,...FOLLOWUPS[recipient],...(last.followup||{attempts:0,completed:false,score:0})};
}
// The recipient's ending is a narrative consequence of the completed
// follow-up, not a claim that extra objectives or contracts were fulfilled.
export function campaignEpilogue(record){
 const route=campaignFollowup(record);
 if(!route?.completed)return '';
 const evidence=campaignEvidenceSummary(record);
 const ending=route.recipient==='cipher'?'Cipher cierra el expediente en los archivos reservados.':'Iris remite el expediente por el canal diplomático.';
 const scope=evidence.unknown?' Parte del historial de pruebas no consta.':evidence.missed?' Quedan lagunas en las pruebas originales.':' Las pruebas secundarias disponibles se recuperaron íntegramente.';
 const stakes=evidence.unknown?'':evidence.missed?' Quien financia las pruebas conserva una vía de escape.':' La cadena de custodia permite señalar a quien financia las pruebas.';
 return ending+scope+stakes;
}
// Distinctions are projections of the saved campaign, not repeatable XP awards.
// First-attempt completion means every recorded operation had exactly one attempt.
export function campaignDistinctions(record){
 const safe=sanitizeCampaign(record),route=campaignFollowup(safe);
 if(!route?.completed)return [];
 const e=campaignEvidenceSummary(safe);
 const awards=[{id:'ledger-closed',name:'Expediente cerrado'},
  route.recipient==='cipher'?{id:'ledger-cipher',name:'Custodio de secretos'}:{id:'ledger-iris',name:'Enlace diplomático'}];
 if(e.available>0&&!e.unknown&&!e.missed)awards.push({id:'ledger-complete-evidence',name:'Cadena de custodia'});
 if(safe.every(s=>s.attempts===1)&&route.attempts===1)awards.push({id:'ledger-first-attempt',name:'Sin segunda oportunidad'});
 return awards;
}
export function resolveCampaignFollowup(record,raw,scenario){
 const route=campaignFollowup(record);
 return route&&raw===route.recipient&&scenario===route.scenario&&!route.completed?route.recipient:null;
}
export function recordCampaignFollowup(record,recipient,scenario,report){
 const safe=sanitizeCampaign(record),route=campaignFollowup(safe);
 if(!route||recipient!==route.recipient||resolveCampaignFollowup(safe,recipient,scenario)!==route.recipient||typeof report?.success!=='boolean'||route.attempts===Number.MAX_SAFE_INTEGER)return {record:safe,accepted:false};
 safe.at(-1).followup={attempts:route.attempts+1,completed:report.success,score:report.success?count(report.score):0};
 return {record:safe,accepted:true};
}
export function readCampaign(storage){
 try{const data=JSON.parse(storage?.getItem(CAMPAIGN_KEY)||'null');return sanitizeCampaign(data?.version===1?data.stages:null);}catch{return sanitizeCampaign(null);}
}
export function writeCampaign(storage,record){
 try{if(!storage)return false;storage.setItem(CAMPAIGN_KEY,JSON.stringify({version:1,stages:sanitizeCampaign(record)}));return true;}catch{return false;}
}

// Previous successful stage owns the wound snapshot. Retries and reloads never heal it again.
export function campaignStageMedical(record,stage,agents){
 const safe=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe))return [];
 return campaignMedicalPreview(agents,safe[stage-1].wounds);
}
export function applyCampaignMedical(record,stage,agents){
 const preview=campaignStageMedical(record,stage,agents);
 for(const row of preview){const a=agents.find(agent=>campaignServiceIdentity(agent)===campaignServiceIdentity(row));if(a)a.hp=row.hp;}
 return preview;
}

export function applyCampaignStageSupplies(record,stage,agents,medkitRecipient='auto'){
 const safe=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe))return [];
 return applyCampaignSupplies(agents,safe[stage-1].supplies,medkitRecipient);
}

export function previewCampaignStageSupplies(record,stage,agents,difficulty,medkitRecipient='auto'){
 const safe=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe))return [];
 return previewCampaignSupplies(agents,safe[stage-1].supplies,difficulty,medkitRecipient);
}

export function campaignStageMedkitCandidates(record,stage,agents){
 const safe=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe))return [];
 return campaignMedkitCandidates(agents,safe[stage-1].supplies);
}
