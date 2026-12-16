import {campaignMedicalPreview,captureCampaignWounds,campaignDeploymentHp,sanitizeCampaignWounds} from './campaignMedical.js';
import {campaignServiceIdentity} from './campaignIdentity.js';
export {captureCampaignWounds};
// Same bounded recovery as the existing story campaign, but a separate
// contract ledger. Preview from the raw extraction deficit, never from a
// previously recovered HP value, so recreating a briefing cannot heal twice.
export function applyMercenaryMedical(wallet,agents){
 const preview=campaignMedicalPreview(agents,wallet?.mercenaryWounds);
 for(const row of preview){const a=agents.find(a=>campaignServiceIdentity(a)===campaignServiceIdentity(row));if(a)a.hp=row.hp;}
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
 if(!missing)return reject('healthy');
 const cost=missing*MEDICAL_CREDIT_PER_HP;
 return {ok:Number.isSafeInteger(wallet.balance)&&wallet.balance>=cost,reason:wallet.balance>=cost?null:'funds',id,issued:wallet.issued,deficit,maxHp,hp,missing,cost};
}

// Canonical ledger stamp for the reservation fence. Ordering of persisted
// identity keys does not change the medical state.
export function mercenaryMedicalStamp(wallet){
 const wounds=sanitizeCampaignWounds(wallet?.mercenaryWounds);
 return JSON.stringify(Object.keys(wounds).sort().map(id=>[id,wounds[id]]));
}
// Compare the health the player actually reviewed, not a previous recovery
// result. Only the predeployment caller may apply a refreshed preview.
export function mercenaryMedicalMatches(wallet,agents){
 const preview=campaignMedicalPreview(agents,wallet?.mercenaryWounds);
 return preview.length===agents.length&&preview.every(row=>agents.some(a=>campaignServiceIdentity(a)===campaignServiceIdentity(row)&&a.hp===row.hp));
}
