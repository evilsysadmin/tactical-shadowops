import {sanitizeCampaignSupplies,captureCampaignSupplies,applyCampaignSupplies} from './campaignSupplies.js';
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
export function sanitizeCampaign(value){
 let unlocked=true;
 return CAMPAIGN_STAGES.map((_,i)=>{
  const row=unlocked&&Array.isArray(value)?value[i]:null,attempts=count(row?.attempts);
  const completed=attempts>0&&row?.completed===true;
  unlocked=completed;
  return {attempts,completed,score:completed?count(row?.score):0,wounds:completed?sanitizeCampaignWounds(row?.wounds):{},supplies:completed?sanitizeCampaignSupplies(row?.supplies):{}};
 });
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
 return {record:next,accepted:true,advanced:report.success};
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

export function applyCampaignStageSupplies(record,stage,agents){
 const safe=sanitizeCampaign(record);
 if(!Number.isInteger(stage)||stage<=0||stage!==nextCampaignStage(safe))return [];
 return applyCampaignSupplies(agents,safe[stage-1].supplies);
}
