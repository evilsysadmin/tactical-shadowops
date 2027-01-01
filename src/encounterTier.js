// Who the squad is hired against. A nobody gets underworld work: rivals with
// few resources and worse equipment. The authored campaign and its follow-up
// keep the original professional security; paid side work declares its own
// tier; an operation without a contract follows the squad's reputation.
export const STREET_REPUTATION_LIMIT=15;
// The first corporate clients are guarded by the cheapest contractor: modern
// guns, but poor and worn ones. Properly armed people wait for a known name.
export const BUDGET_REPUTATION_LIMIT=25;
const BUDGET_CREWS=Object.freeze(['professional','private','hotel','consulate','garrison']);
const armed=(tier,reputation)=>BUDGET_CREWS.includes(tier)&&!(Number.isSafeInteger(reputation)&&reputation>=BUDGET_REPUTATION_LIMIT)?tier+':budget':tier;
// One stable seed per scenario, operation and deployment number: a new
// deployment meets a differently equipped crew; a reload meets the same one.
export function encounterSeed(scenario,code,issued){
 let hash=0;
 for(const char of String(scenario)+':'+(Number.isSafeInteger(code)?code:0)+':'+(Number.isSafeInteger(issued)&&issued>=0?issued:0))hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
 return hash;
}
// Outside the authored campaign, each named site has its own people. The lab
// keeps the elite detail; a side job may name a specific crew.
const SITE_CREWS=Object.freeze({'bank-v1':'private','mall-v1':'private','barracks-v1':'garrison','villa-v1':'hotel','warehouse-expanded-v1':'private','biker-club-v1':'bikers','biker-den-v1':'bikers','hotel-v1':'hotel','consulate-v1':'consulate','docks-v1':'garrison','desert-town-v1':'warband','mountain-fort-v1':'warband','sahel-mine-v1':'warband','radio-station-v1':'private','garage-v1':'street','rail-yard-v1':'private'});
const siteCrew=scenario=>typeof scenario==='string'&&Object.hasOwn(SITE_CREWS,scenario)?SITE_CREWS[scenario]:'professional';
// Neither place depends on the squad's name: these people are always there.
const RESIDENT_SITES=Object.freeze(['mall-v1','biker-club-v1','biker-den-v1','barracks-v1','villa-v1','desert-town-v1','mountain-fort-v1','sahel-mine-v1','radio-station-v1','garage-v1','rail-yard-v1','coast-road-v1','night-train-v1','smugglers-cove-v1','mountain-pass-v1']);
export function encounterTier({campaignStage=null,followup=null,sideJob=null,reputation=0,scenario=null}={}){
 if(campaignStage!==null||followup)return 'professional';
 if(sideJob)return armed(sideJob.crew??(sideJob.tier==='street'?'street':siteCrew(sideJob.scenario)),reputation);
 if(RESIDENT_SITES.includes(scenario))return armed(siteCrew(scenario),reputation);
 return Number.isSafeInteger(reputation)&&reputation>=STREET_REPUTATION_LIMIT?armed(siteCrew(scenario),reputation):'street';
}
