import {campaignServiceIdentity} from './campaignIdentity.js';
import {sanitizeCampaignSupplies,captureCampaignSupplies,applyCampaignSupplies,previewCampaignSupplies,campaignMedkitCandidates} from './campaignSupplies.js';
import {sanitizeCampaignWounds,captureCampaignWounds,campaignMedicalPreview} from './campaignMedical.js';
import {CAMPAIGN_STAGES} from './campaignChapters.js';
// Campaigns are bounded, local records. Advancement requires a real successful
// report for the current stage and scenario; ordinary missions never count.
// The engine is parameterised by a campaign descriptor so several investigations
// can coexist; black-ledger stays the default for every existing caller.
const RECIPIENTS=Object.freeze({cipher:'Cipher · Investigación reservada',iris:'Iris · Vía diplomática'});
const FOLLOWUPS=Object.freeze({
 cipher:Object.freeze({scenario:'hotel-v1',name:'Ecos de Meridian',brief:'Cipher solicita recuperar un expediente de seguimiento en el Hotel Meridian.'}),
 iris:Object.freeze({scenario:'consulate-v1',name:'Canal reservado',brief:'Iris solicita recuperar el expediente del Consulado por la vía diplomática.'})
});
const BIOLAB_STAGES=Object.freeze([
 Object.freeze({scenario:'lab-v1',name:'La copia',brief:'La copia de Biolab que recuperasteis en Helix no era el expediente: era un índice. Volved al laboratorio y seguid el rastro de quien lo escribió.'}),
 Object.freeze({scenario:'consulate-v1',name:'El enlace',brief:'El índice señala a un enlace diplomático que mueve los pagos. El Consulado guarda su agenda: recuperadla sin que nadie note la visita.'}),
 Object.freeze({scenario:'hotel-v1',name:'El encuentro',brief:'La agenda cita un encuentro en el Hotel Meridian. Recuperad el expediente de la habitación y cerrad el círculo de la copia.'})
]);
export const BLACK_LEDGER=Object.freeze({id:'black-ledger',key:'tactical-shadowops:campaign:black-ledger:v1',name:'Black Ledger',stages:CAMPAIGN_STAGES,recipients:RECIPIENTS,followups:FOLLOWUPS,awardPrefix:'ledger'});
export const BIOLAB_COPY=Object.freeze({id:'biolab-copy',key:'tactical-shadowops:campaign:biolab-copy:v1',name:'La copia de Biolab',stages:BIOLAB_STAGES,recipients:RECIPIENTS,followups:FOLLOWUPS,awardPrefix:'biolab'});
export const CAMPAIGNS=Object.freeze({[BLACK_LEDGER.id]:BLACK_LEDGER,[BIOLAB_COPY.id]:BIOLAB_COPY});
export const CAMPAIGN_ID=BLACK_LEDGER.id;
export const CAMPAIGN_KEY=BLACK_LEDGER.key;
export {CAMPAIGN_STAGES};
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const EVIDENCE_STATES=['secured','missed','unavailable'];
export function sanitizeCampaign(value,camp=BLACK_LEDGER){
 let unlocked=true;
 const stages=camp.stages.map((_,i)=>{
  const row=unlocked&&Array.isArray(value)?value[i]:null,attempts=count(row?.attempts);
  const completed=attempts>0&&row?.completed===true;
  unlocked=completed;
  return {attempts,completed,score:completed?count(row?.score):0,wounds:completed?sanitizeCampaignWounds(row?.wounds):{},supplies:completed?sanitizeCampaignSupplies(row?.supplies):{},...(completed&&EVIDENCE_STATES.includes(row?.evidence)?{evidence:row.evidence}:{})};
 });
 const last=stages.at(-1),recipient=value?.[camp.stages.length-1]?.recipient;
 if(last.completed&&stages.some(row=>row.evidence==='secured')&&Object.hasOwn(camp.recipients,recipient)){
  last.recipient=recipient;
  const row=value[camp.stages.length-1]?.followup,attempts=count(row?.attempts);
  if(attempts){const completed=row.completed===true;last.followup={attempts,completed,score:completed?count(row.score):0};}
 }
 return stages;
}
export function nextCampaignStage(record,camp=BLACK_LEDGER){
 const index=sanitizeCampaign(record,camp).findIndex(row=>!row.completed);
 return index<0?null:index;
}
export function resolveCampaignStage(id,raw,scenario){
 const camp=CAMPAIGNS[id];
 if(!camp||typeof raw!=='string'||! /^\d+$/.test(raw))return null;
 const stage=Number(raw);
 return camp.stages[stage]?.scenario===scenario?stage:null;
}
export function recordCampaignOutcome(record,stage,scenario,report,agents,camp=BLACK_LEDGER){
 const next=sanitizeCampaign(record,camp);
 if(!Number.isInteger(stage)||stage!==nextCampaignStage(next,camp)||camp.stages[stage]?.scenario!==scenario||typeof report?.success!=='boolean')return {record:next,accepted:false,advanced:false};
 const row=next[stage];if(row.attempts===Number.MAX_SAFE_INTEGER)return {record:next,accepted:false,advanced:false};
 row.attempts++;row.completed=report.success;row.score=report.success?count(report.score):0;row.wounds=captureCampaignWounds(agents,report)||{};row.supplies=captureCampaignSupplies(agents,report);
 if(report.success&&report.intelAvailable===false)row.evidence='unavailable';
 else if(report.success&&report.intelAvailable===true&&typeof report.intelSecured==='boolean')row.evidence=report.intelSecured?'secured':'missed';
 return {record:next,accepted:true,advanced:report.success};
}
// Evidence from completed stages only. Legacy missing facts stay unknown.
export function campaignEvidenceSummary(record,camp=BLACK_LEDGER){
 const completed=sanitizeCampaign(record,camp).filter(row=>row.completed);
 const secured=completed.filter(row=>row.evidence==='secured').length;
 const missed=completed.filter(row=>row.evidence==='missed').length;
 const unknown=completed.filter(row=>!row.evidence).length;
 return {secured,missed,unknown,available:secured+missed,complete:completed.length===camp.stages.length};
}
export function campaignEvidenceLabel(record,camp=BLACK_LEDGER){
 const e=campaignEvidenceSummary(record,camp);
 if(!e.available&&!e.unknown)return '';
 const progress='Pruebas secundarias: '+e.secured+'/'+e.available+(e.unknown?' · '+e.unknown+' etapa(s) sin registro':'');
 const quality=e.complete&&!e.unknown&&e.available?' · '+(e.missed?'Expediente parcial':'Expediente íntegro'):'';
 const epilogue=campaignEpilogue(record,camp);
 const awards=campaignDistinctions(record,camp);
 return progress+quality+(epilogue?' · '+epilogue:'')+(awards.length?' · Distinciones: '+awards.map(a=>a.name).join(', '):'');
}
// The evidence handoff is a campaign-specific, irreversible narrative decision.
// No relationship points are fabricated from contracts that were not played.
export function campaignHandoff(record,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp),last=safe.at(-1);
 if(!last.completed||!safe.some(row=>row.evidence==='secured'))return null;
 const recipient=last.recipient??null;
 return {recipient,label:recipient?camp.recipients[recipient]:null};
}
export function chooseCampaignHandoff(record,recipient,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp),handoff=campaignHandoff(safe,camp);
 if(!handoff||handoff.recipient||!Object.hasOwn(camp.recipients,recipient))return {record:safe,accepted:false};
 safe.at(-1).recipient=recipient;
 return {record:safe,accepted:true};
}
// Branch operations reuse authored maps, but only the chosen recipient's
// explicit follow-up context can advance this separate campaign record.
export function campaignFollowup(record,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp),last=safe.at(-1),recipient=last.recipient;
 if(!recipient)return null;
 return {recipient,...camp.followups[recipient],...(last.followup||{attempts:0,completed:false,score:0})};
}
// The recipient's ending is a narrative consequence of the completed
// follow-up, not a claim that extra objectives or contracts were fulfilled.
export function campaignEpilogue(record,camp=BLACK_LEDGER){
 const route=campaignFollowup(record,camp);
 if(!route?.completed)return '';
 const evidence=campaignEvidenceSummary(record,camp);
 const ending=route.recipient==='cipher'?'Cipher cierra el expediente en los archivos reservados.':'Iris remite el expediente por el canal diplomático.';
 const scope=evidence.unknown?' Parte del historial de pruebas no consta.':evidence.missed?' Quedan lagunas en las pruebas originales.':' Las pruebas secundarias disponibles se recuperaron íntegramente.';
 const stakes=evidence.unknown?'':evidence.missed?' Quien financia las pruebas conserva una vía de escape.':' La cadena de custodia permite señalar a quien financia las pruebas.';
 return ending+scope+stakes;
}
// Distinctions are projections of the saved campaign, not repeatable XP awards.
// First-attempt completion means every recorded operation had exactly one attempt.
export function campaignDistinctions(record,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp),route=campaignFollowup(safe,camp);
 if(!route?.completed)return [];
 const e=campaignEvidenceSummary(safe,camp),p=camp.awardPrefix;
 const awards=[{id:p+'-closed',name:'Expediente cerrado'},
  route.recipient==='cipher'?{id:p+'-cipher',name:'Custodio de secretos'}:{id:p+'-iris',name:'Enlace diplomático'}];
 if(e.available>0&&!e.unknown&&!e.missed)awards.push({id:p+'-complete-evidence',name:'Cadena de custodia'});
 if(safe.every(s=>s.attempts===1)&&route.attempts===1)awards.push({id:p+'-first-attempt',name:'Sin segunda oportunidad'});
 return awards;
}
export function resolveCampaignFollowup(record,raw,scenario,camp=BLACK_LEDGER){
 const route=campaignFollowup(record,camp);
 return route&&raw===route.recipient&&scenario===route.scenario&&!route.completed?route.recipient:null;
}
export function recordCampaignFollowup(record,recipient,scenario,report,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp),route=campaignFollowup(safe,camp);
 if(!route||recipient!==route.recipient||resolveCampaignFollowup(safe,recipient,scenario,camp)!==route.recipient||typeof report?.success!=='boolean'||route.attempts===Number.MAX_SAFE_INTEGER)return {record:safe,accepted:false};
 safe.at(-1).followup={attempts:route.attempts+1,completed:report.success,score:report.success?count(report.score):0};
 return {record:safe,accepted:true};
}
export function readCampaign(storage,camp=BLACK_LEDGER){
 try{const data=JSON.parse(storage?.getItem(camp.key)||'null');return sanitizeCampaign(data?.version===1?data.stages:null,camp);}catch{return sanitizeCampaign(null,camp);}
}
export function writeCampaign(storage,record,camp=BLACK_LEDGER){
 try{if(!storage)return false;storage.setItem(camp.key,JSON.stringify({version:1,stages:sanitizeCampaign(record,camp)}));return true;}catch{return false;}
}

// Previous successful stage owns the wound snapshot. Retries and reloads never heal it again.
export function campaignStageMedical(record,stage,agents,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe,camp))return [];
 return campaignMedicalPreview(agents,safe[stage-1].wounds);
}
export function applyCampaignMedical(record,stage,agents,camp=BLACK_LEDGER){
 const preview=campaignStageMedical(record,stage,agents,camp);
 for(const row of preview){const a=agents.find(agent=>campaignServiceIdentity(agent)===campaignServiceIdentity(row));if(a)a.hp=row.hp;}
 return preview;
}

export function applyCampaignStageSupplies(record,stage,agents,medkitRecipient='auto',camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe,camp))return [];
 return applyCampaignSupplies(agents,safe[stage-1].supplies,medkitRecipient);
}

export function previewCampaignStageSupplies(record,stage,agents,difficulty,medkitRecipient='auto',camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe,camp))return [];
 return previewCampaignSupplies(agents,safe[stage-1].supplies,difficulty,medkitRecipient);
}

export function campaignStageMedkitCandidates(record,stage,agents,camp=BLACK_LEDGER){
 const safe=sanitizeCampaign(record,camp);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe,camp))return [];
 return campaignMedkitCandidates(agents,safe[stage-1].supplies);
}
