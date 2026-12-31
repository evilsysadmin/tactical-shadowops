import {STREET_REPUTATION_LIMIT} from './encounterTier.js';
// A squad without renown does not get the plans of a bank, a lab, a hotel or
// a consulate. Free operations on these authored corporate sites wait for the
// same reputation as professional work; contracts and the campaign that send
// the squad there carry their own gates.
export const CORPORATE_SCENARIOS=Object.freeze(['lab-v1','bank-v1','hotel-v1','consulate-v1','mall-v1','barracks-v1','villa-v1','desert-town-v1','mountain-fort-v1','sahel-mine-v1','radio-station-v1','rail-yard-v1']);
// Procedural laboratories and data centres are corporate sites too.
const PROCEDURAL_CORPORATE=/^(?:lab|datacenter)-proc-v\d+-\d+$/;
export const isCorporateScenario=id=>CORPORATE_SCENARIOS.includes(id)||typeof id==='string'&&PROCEDURAL_CORPORATE.test(id);
export function freeOperationLock(scenarioId,reputation){
 if(!isCorporateScenario(scenarioId))return null;
 const current=Number.isSafeInteger(reputation)&&reputation>=0?reputation:0;
 return current>=STREET_REPUTATION_LIMIT?null:{reputation:current,required:STREET_REPUTATION_LIMIT};
}
export const freeOperationLockLabel=lock=>'Sin reputación nadie os pasa los planos de este sitio: reputación '+lock.reputation+'/'+lock.required+'.';
