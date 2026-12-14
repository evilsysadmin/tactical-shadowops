import {connectedFacilityBlueprint} from './proceduralConnected.js';
import {parseLevel} from './levels.js';

// New seed namespace: the existing v1–v3 maps, records and extraction rules stay intact.
export function dualObjectiveFacilityBlueprint(seed){
 const base=connectedFacilityBlueprint(seed);
 return {...base,id:'facility-v4-'+seed,name:'Doble objetivo '+seed,title:'DOBLE OBJETIVO '+seed,
  subtitle:'Instalación procedural · Expediente e inteligencia obligatorios',
  bestKey:'tactical-shadowops.facility.v4.'+seed,requiresIntel:true};
}
export const makeDualObjectiveFacilityLevel=seed=>parseLevel(dualObjectiveFacilityBlueprint(seed));
