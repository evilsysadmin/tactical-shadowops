import {sanitizeCampaignSupplies,captureCampaignSupplies,applyCampaignSupplies,previewCampaignSupplies,campaignMedkitCandidates} from './campaignSupplies.js';
import {sanitizeCampaignWounds,captureCampaignWounds,campaignMedicalPreview} from './campaignMedical.js';
// One bounded, local campaign. Advancement requires a real successful report
// for the current stage and scenario; ordinary missions never count.
export const CAMPAIGN_ID='black-ledger';
export const CAMPAIGN_KEY='tactical-shadowops:campaign:black-ledger:v1';
export const CAMPAIGN_STAGES=Object.freeze([
 Object.freeze({scenario:'lab-v1',name:'Helix',brief:'Recupera el expediente del laboratorio.'}),
 Object.freeze({scenario:'bank-v1',name:'Banco Aurelia',brief:'Sigue la pista hasta el archivo financiero.'}),
 Object.freeze({scenario:'docks-v1',name:'Muelle 9',brief:'Cierra la investigación recuperando el último expediente.'})
]);
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const EVIDENCE_STATES=['secured','missed','unavailable'];
const RECIPIENTS=Object.freeze({cipher:'Cipher · Investigación reservada',iris:'Iris · Vía diplomática'});
export function sanitizeCampaign(value){
 let unlocked=true;
 const stages=CAMPAIGN_STAGES.map((_,i)=>{
  const row=unlocked&&Array.isArray(value)?value[i]:null,attempts=count(row?.attempts);
  const completed=attempts>0&&row?.completed===true;
  unlocked=completed;
  return {attempts,completed,score:completed?count(row?.score):0,wounds:completed?sanitizeCampaignWounds(row?.wounds):{},supplies:completed?sanitizeCampaignSupplies(row?.supplies):{},...(completed&&EVIDENCE_STATES.includes(row?.evidence)?{evidence:row.evidence}:{})};
 });
 const last=stages.at(-1),recipient=value?.[CAMPAIGN_STAGES.length-1]?.recipient;
 if(last.completed&&stages.some(row=>row.evidence==='secured')&&Object.hasOwn(RECIPIENTS,recipient))last.recipient=recipient;
 return stages;
}
export function nextCampaignStage(record){
 const index=sanitizeCampaign(record).findIndex(row=>!row.completed);
 return index<0?null:index;
}
export function resolveCampaignStage(id,raw,scenario){
 if(id!==CAMPAIGN_ID||typeof raw!=='string'||! /^[0-2]$/.test(raw))return null;
 const stage=Number(raw);
 return CAMPAIGN_STAGES[stage].scenario===scenario?stage:null;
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
 if(!e.complete||e.unknown||!e.available)return progress;
 return progress+' · '+(e.missed?'Expediente parcial':'Expediente íntegro');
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
 for(const row of preview){const a=agents.find(agent=>agent.name===row.name);if(a)a.hp=row.hp;}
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
