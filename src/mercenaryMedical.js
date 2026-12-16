import {campaignMedicalPreview,captureCampaignWounds} from './campaignMedical.js';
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
