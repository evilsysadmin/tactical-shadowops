import {campaignServiceIdentity} from './campaignIdentity.js';
import {deploymentReserve} from './difficulty.js';
// Fictional campaign economy: remaining rounds are a shared abstract ammo
// quantity per operative, independent of weapon selection. No real-world calibers.
export const CAMPAIGN_RESUPPLY=Object.freeze({rounds:12,teamMedkits:1,maxMedkits:2});
const NAMES=['Vega','Echo'];
const count=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const safe=n=>count(n)??0;
export function sanitizeCampaignSupplies(value){
 const result={};
 for(const [id,row] of Object.entries(value??{})){if(campaignServiceIdentity(id)!==id)continue;const rounds=count(row?.rounds),medkits=count(row?.medkits);if(rounds!==null&&medkits!==null)result[id]={rounds,medkits:Math.min(medkits,CAMPAIGN_RESUPPLY.maxMedkits)};}
 return result;
}
export function captureCampaignSupplies(agents,report){
 if(report?.success!==true||!Array.isArray(agents))return {};
 return sanitizeCampaignSupplies(Object.fromEntries(agents.filter(a=>campaignServiceIdentity(a)&&a.loadout?.slots).map(a=>[campaignServiceIdentity(a),{rounds:Object.values(a.loadout.slots).reduce((n,s)=>n+safe(s.magazine)+safe(s.reserve),0),medkits:safe(a.loadout.medkits)}])));
}
// Apply only once after ordinary deployment modifiers have capped the new loadout.
// Allocate magazines first, then reserves; extra ammo beyond loadout capacity is not banked.
export function applyCampaignSupplies(agents,supplies,medkitRecipient='auto'){
 const stored=sanitizeCampaignSupplies(supplies),eligible=agents.filter(a=>campaignServiceIdentity(a)&&stored[campaignServiceIdentity(a)]&&a.loadout?.slots);
 for(const a of eligible){
  const row=stored[campaignServiceIdentity(a)];let remaining=Math.min(Number.MAX_SAFE_INTEGER,row.rounds+CAMPAIGN_RESUPPLY.rounds);
  const slots=['primary','secondary'].map(key=>a.loadout.slots[key]).filter(Boolean);
  for(const field of ['magazine','reserve'])for(const slot of slots){const allocated=Math.min(safe(slot[field]),remaining);slot[field]=allocated;remaining-=allocated;}
  a.loadout.medkits=row.medkits;
 }
 // One team kit, assigned to the operative with fewer kits; wounded first on ties.
 const candidates=eligible.filter(a=>a.loadout.medkits<CAMPAIGN_RESUPPLY.maxMedkits);
 const recipient=candidates.find(a=>a.name===medkitRecipient)||[...candidates].sort((a,b)=>a.loadout.medkits-b.loadout.medkits||(b.maxHp-b.hp)-(a.maxHp-a.hp)||NAMES.indexOf(a.name)-NAMES.indexOf(b.name))[0];
 if(recipient)recipient.loadout.medkits+=CAMPAIGN_RESUPPLY.teamMedkits;
 return eligible.map(a=>({name:a.name,rounds:Object.values(a.loadout.slots).reduce((n,s)=>n+safe(s.magazine)+safe(s.reserve),0),medkits:a.loadout.medkits}));
}

// Preview the identical allocation on isolated copies, including the difficulty cap.
export function previewCampaignSupplies(agents,supplies,difficulty,medkitRecipient='auto'){
 const copies=agents.map(a=>({name:a.name,serviceId:a.serviceId,hp:a.hp,maxHp:a.maxHp,loadout:{medkits:a.loadout.medkits,slots:Object.fromEntries(Object.entries(a.loadout.slots).map(([key,slot])=>[key,{...slot,reserve:deploymentReserve(slot.reserve,difficulty)}]))}}));
 return applyCampaignSupplies(copies,supplies,medkitRecipient);
}

export function campaignMedkitCandidates(agents,supplies){
 const stored=sanitizeCampaignSupplies(supplies);
 return agents.filter(a=>campaignServiceIdentity(a)&&a.loadout?.slots&&stored[campaignServiceIdentity(a)]?.medkits<CAMPAIGN_RESUPPLY.maxMedkits).map(a=>a.name).sort((a,b)=>{const index=n=>NAMES.includes(n)?NAMES.indexOf(n):NAMES.length;return index(a)-index(b);});
}
