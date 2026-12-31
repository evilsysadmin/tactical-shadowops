import {normalizeLimbs} from './limbWounds.js';
import {campaignMedicalPreview,captureCampaignWounds,campaignDeploymentHp,sanitizeCampaignWounds} from './campaignMedical.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
export {captureCampaignWounds};
// A night that went wrong leaves its marks too, but nobody goes back out at
// death's door: past this the crew stays in bed until they can walk.
export const WORST_AFTER_FAILURE=55;
export function captureFailedWounds(agents){
 const wounds=captureCampaignWounds(agents,{success:true});
 return wounds&&Object.fromEntries(Object.entries(wounds).map(([id,n])=>[id,Math.min(WORST_AFTER_FAILURE,n)]));
}
// Failing never heals: an older, deeper wound stays as it was.
export function failedWounds(before,evidence){
 const old=sanitizeCampaignWounds(before),fresh=sanitizeCampaignWounds(evidence),out={...old};
 for(const [id,n] of Object.entries(fresh))out[id]=Math.max(old[id]??0,Math.min(WORST_AFTER_FAILURE,n));
 return out;
}
// Same bounded recovery as the existing story campaign, but a separate
// contract ledger. Preview from the raw extraction deficit, never from a
// previously recovered HP value, so recreating a briefing cannot heal twice.
const persistentLimbs=raw=>normalizeLimbs({arms:raw?.arms,legs:raw?.legs});
export function normalizeMercenaryInjuries(raw){
 const result={};for(const [id,value] of Object.entries(raw??{})){const injury=persistentLimbs(value);if(campaignServiceIdentity(id)===id&&injury)result[id]=injury;}return result;
}
// Injury history follows service identity. Resting on the bench clears one level
// per settled operation; the active team needs treatment or a field medkit.
export function settleMercenaryInjuries(previous,agents,success,reserve=[]){
 const next=normalizeMercenaryInjuries(previous);
 for(const a of agents??[]){
  const id=campaignServiceIdentity(a);if(!id)continue;
  const old=next[id],now=persistentLimbs(a.limbs),injury=success?now:persistentLimbs({arms:Math.max(old?.arms??0,now?.arms??0),legs:Math.max(old?.legs??0,now?.legs??0)});
  if(injury)next[id]=injury;else delete next[id];
 }
 for(const id of reserve){const old=next[id];if(!old)continue;const recovered=persistentLimbs({arms:(old.arms??0)-1,legs:(old.legs??0)-1});if(recovered)next[id]=recovered;else delete next[id];}
 return next;
}
export function applyMercenaryMedical(wallet,agents){
 const preview=campaignMedicalPreview(agents,wallet?.mercenaryWounds);
 for(const row of preview){const a=agents.find(a=>campaignServiceIdentity(a)===campaignServiceIdentity(row));if(a){a.hp=row.hp;const injury=normalizeMercenaryInjuries(wallet?.mercenaryInjuries)[campaignServiceIdentity(a)];if(injury)a.limbs=injury;else delete a.limbs;}}
 return preview;
}

// Fictional credit price. Charge only for recovery still needed after the
// existing free inter-contract medical allowance, never for healed HP.
export const MEDICAL_CREDIT_PER_HP=1;
export function mercenaryTreatmentQuote(wallet,id,maxHp){
 const reject=reason=>({ok:false,reason});
 if(!wallet||wallet.issued!==wallet.settled||wallet.mercenary?.active)return reject('active-run');
 if(campaignServiceIdentity(id)!==id||!Number.isSafeInteger(maxHp)||maxHp<=0)return reject('invalid');
 const deficit=sanitizeCampaignWounds(wallet.mercenaryWounds)[id];
 const hp=campaignDeploymentHp(maxHp,deficit),missing=maxHp-hp;
 const injury=normalizeMercenaryInjuries(wallet.mercenaryInjuries)[id];
 if(!missing&&!injury)return reject('healthy');
 const cost=missing*MEDICAL_CREDIT_PER_HP+10*((injury?.arms??0)+(injury?.legs??0));
 return {ok:Number.isSafeInteger(wallet.balance)&&wallet.balance>=cost,reason:wallet.balance>=cost?null:'funds',id,issued:wallet.issued,deficit,maxHp,hp,missing,cost,...(injury?{injury}:{})};
}

// Canonical ledger stamp for the reservation fence. Ordering of persisted
// identity keys does not change the medical state.
export function mercenaryMedicalStamp(wallet){
 const wounds=sanitizeCampaignWounds(wallet?.mercenaryWounds);
 const injuries=normalizeMercenaryInjuries(wallet?.mercenaryInjuries);return JSON.stringify([Object.keys(wounds).sort().map(id=>[id,wounds[id]]),Object.keys(injuries).sort().map(id=>[id,injuries[id]])]);
}
// Compare the health the player actually reviewed, not a previous recovery
// result. Only the predeployment caller may apply a refreshed preview.
export function mercenaryMedicalMatches(wallet,agents){
 const preview=campaignMedicalPreview(agents,wallet?.mercenaryWounds);
 return preview.length===agents.length&&preview.every(row=>agents.some(a=>campaignServiceIdentity(a)===campaignServiceIdentity(row)&&a.hp===row.hp&&JSON.stringify(persistentLimbs(a.limbs))===JSON.stringify(normalizeMercenaryInjuries(wallet?.mercenaryInjuries)[campaignServiceIdentity(a)]??null)));
}
