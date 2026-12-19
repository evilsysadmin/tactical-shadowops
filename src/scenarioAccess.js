import {STREET_REPUTATION_LIMIT} from './encounterTier.js';
// A squad without renown does not get the plans of a bank, a lab, a hotel or
// a consulate. Free operations on these authored corporate sites wait for the
// same reputation as professional work; contracts and the campaign that send
// the squad there carry their own gates.
export const CORPORATE_SCENARIOS=Object.freeze(['lab-v1','bank-v1','hotel-v1','consulate-v1']);
export function freeOperationLock(scenarioId,reputation){
 if(!CORPORATE_SCENARIOS.includes(scenarioId))return null;
 const current=Number.isSafeInteger(reputation)&&reputation>=0?reputation:0;
 return current>=STREET_REPUTATION_LIMIT?null:{reputation:current,required:STREET_REPUTATION_LIMIT};
}
export const freeOperationLockLabel=lock=>'Sin reputación nadie os pasa los planos de este edificio: reputación '+lock.reputation+'/'+lock.required+'.';
