import {prepareCompanionRecovery} from './companionRecovery.js';
import {applyCareer} from './career.js';
import {applyCampaignMedical} from './campaign.js';
import {applyMercenaryMedical} from './mercenaryMedical.js';
// Only for predeployment creation and career changes. Reapply the canonical
// missing-HP record after recalculating skills/max HP, never stack recovery.
export function applyPreparationCareer(sim,career,{campaignRecord=[],campaignStage=null,mercenaryWallet=null}={}){
 applyCareer(sim,career);
 prepareCompanionRecovery(sim.state,career);
 if(mercenaryWallet)applyMercenaryMedical(mercenaryWallet,sim.state.agents);
 else applyCampaignMedical(campaignRecord,campaignStage,sim.state.agents);
}
