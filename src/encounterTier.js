// Who the squad is hired against. A nobody gets underworld work: rivals with
// few resources and worse equipment. The authored campaign and its follow-up
// keep the original professional security; paid side work declares its own
// tier; an operation without a contract follows the squad's reputation.
export const STREET_REPUTATION_LIMIT=15;
export function encounterTier({campaignStage=null,followup=null,sideJob=null,reputation=0}={}){
 if(campaignStage!==null||followup)return 'professional';
 if(sideJob)return sideJob.tier==='street'?'street':'professional';
 return Number.isSafeInteger(reputation)&&reputation>=STREET_REPUTATION_LIMIT?'professional':'street';
}
