// Campaign-only recovery policy. Keep wounds as missing HP so a new maximum
// gained through career progression does not erase injuries or penalize training.
export const CAMPAIGN_RECOVERY=Object.freeze({betweenStages:20,minimumDeploymentHp:35});
const NAMES=Object.freeze(['Vega','Echo']);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const missing=n=>Number.isSafeInteger(n)&&n>=0?n:null;
export function sanitizeCampaignWounds(value){
 const result={};
 for(const name of NAMES){const n=missing(value?.[name]);if(n!==null)result[name]=n;}
 return result;
}
export function captureCampaignWounds(agents,report){
 if(report?.success!==true||!Array.isArray(agents))return null;
 const wounds={};
 for(const name of NAMES){
  const a=agents.find(agent=>agent?.name===name);
  if(!a||!positive(a.maxHp)||!Number.isFinite(a.hp))continue;
  wounds[name]=Math.min(a.maxHp,Math.max(0,Math.round(a.maxHp-a.hp)));
 }
 return wounds;
}
export function campaignDeploymentHp(maxHp,wounds){
 if(!positive(maxHp))return null;
 const deficit=missing(wounds);
 if(deficit===null)return maxHp;
 return Math.min(maxHp,Math.max(CAMPAIGN_RECOVERY.minimumDeploymentHp,maxHp-deficit+CAMPAIGN_RECOVERY.betweenStages));
}
export function campaignMedicalPreview(agents,wounds){
 const safe=sanitizeCampaignWounds(wounds);
 return (Array.isArray(agents)?agents:[]).filter(a=>NAMES.includes(a?.name)&&positive(a.maxHp)).map(a=>{
  const hp=campaignDeploymentHp(a.maxHp,safe[a.name]);
  return {name:a.name,hp,maxHp:a.maxHp,missing:a.maxHp-hp};
 });
}
