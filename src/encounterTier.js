// Who the squad is hired against. A nobody gets underworld work: rivals with
// few resources and worse equipment. The authored campaign and its follow-up
// keep the original professional security; paid side work declares its own
// tier; an operation without a contract follows the squad's reputation.
export const STREET_REPUTATION_LIMIT=15;
// One stable seed per scenario, operation and deployment number: a new
// deployment meets a differently equipped crew; a reload meets the same one.
export function encounterSeed(scenario,code,issued){
 let hash=0;
 for(const char of String(scenario)+':'+(Number.isSafeInteger(code)?code:0)+':'+(Number.isSafeInteger(issued)&&issued>=0?issued:0))hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
 return hash;
}
// Outside the authored campaign, each named site has its own people. The lab
// keeps the elite detail; a side job may name a specific crew.
const SITE_CREWS=Object.freeze({'bank-v1':'bank','hotel-v1':'hotel','consulate-v1':'consulate','docks-v1':'garrison'});
const siteCrew=scenario=>typeof scenario==='string'&&Object.hasOwn(SITE_CREWS,scenario)?SITE_CREWS[scenario]:'professional';
export function encounterTier({campaignStage=null,followup=null,sideJob=null,reputation=0,scenario=null}={}){
 if(campaignStage!==null||followup)return 'professional';
 if(sideJob)return sideJob.crew??(sideJob.tier==='street'?'street':siteCrew(sideJob.scenario));
 return Number.isSafeInteger(reputation)&&reputation>=STREET_REPUTATION_LIMIT?siteCrew(scenario):'street';
}
