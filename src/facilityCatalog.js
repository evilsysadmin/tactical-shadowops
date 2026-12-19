import {makeFacilityLevel} from './proceduralFacility.js';
import {makeSecuredFacilityLevel} from './proceduralSecurity.js';
import {makeConnectedFacilityLevel} from './proceduralConnected.js';
import {makeDualObjectiveFacilityLevel} from './proceduralDualObjective.js';
import {makeEventFacilityLevel} from './proceduralEvents.js';
import {makeWarehouseLevel} from './proceduralWarehouse.js';
import {makeLabLevel} from './proceduralLab.js';
import {makeDatacenterLevel} from './proceduralDatacenter.js';
import {makeLevel} from './levels.js';
import {makeSim} from './sim.js';

export const FACILITY_VERSIONS=Object.freeze([1,2,3,4,5]);
export const LATEST_FACILITY_VERSION=5;
export const DEFAULT_FACILITY_VERSION=2;
export function facilityReference(id){
 if(typeof id!=='string')return null;
 const match=/^facility-v([12345])-(0|[1-9][0-9]{0,9})$/.exec(id);
 if(!match)return null;
 const seed=Number(match[2]),version=Number(match[1]);
 return seed<=0xffffffff?{id,version,seed}:null;
}
export function formatFacilityReference(seed,version=DEFAULT_FACILITY_VERSION){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!FACILITY_VERSIONS.includes(version))throw new RangeError('Invalid facility identity');
 return 'facility-v'+version+'-'+seed;
}
// Explicit versioned references always win over the currently selected default.
export function parseFacilityReference(input,defaultVersion=1){
 if(typeof input!=='string')return null;
 const value=input.trim();
 if(/^facility-/.test(value))return facilityReference(value);
 if(!FACILITY_VERSIONS.includes(defaultVersion))return null;
 return facilityReference('facility-v'+defaultVersion+'-'+value);
}
export function facilityScenario(id){
 const ref=facilityReference(id);
 if(!ref)return null;
 const level=ref.version===1?makeFacilityLevel(ref.seed):ref.version===2?makeSecuredFacilityLevel(ref.seed):ref.version===3?makeConnectedFacilityLevel(ref.seed):ref.version===4?makeDualObjectiveFacilityLevel(ref.seed):makeEventFacilityLevel(ref.seed);
 return Object.freeze({...ref,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,procedural:true,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode,encounterTier,encounterSeed})=>makeLevel(level,makeSim,{mode,encounterTier,encounterSeed})});
}

// Warehouse typology has a separate identity namespace; facility versions remain unchanged.
export function warehouseReference(id){
 if(typeof id!=='string')return null;
 const match=/^warehouse-proc-v1-(0|[1-9][0-9]{0,9})$/.exec(id);
 if(!match)return null;
 const seed=Number(match[1]);
 return seed<=0xffffffff?{id,version:1,seed,family:'warehouse'}:null;
}
export function formatWarehouseReference(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid warehouse identity');
 return 'warehouse-proc-v1-'+seed;
}
export function labReference(id){
 if(typeof id!=='string')return null;
 const match=/^lab-proc-v1-(0|[1-9][0-9]{0,9})$/.exec(id);
 if(!match)return null;
 const seed=Number(match[1]);
 return seed<=0xffffffff?{id,version:1,seed,family:'lab'}:null;
}
export function formatLabReference(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid laboratory identity');
 return 'lab-proc-v1-'+seed;
}
export function datacenterReference(id){
 if(typeof id!=='string')return null;
 const match=/^datacenter-proc-v1-(0|[1-9][0-9]{0,9})$/.exec(id);
 if(!match)return null;
 const seed=Number(match[1]);
 return seed<=0xffffffff?{id,version:1,seed,family:'datacenter'}:null;
}
export function formatDatacenterReference(seed){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('Invalid datacenter identity');
 return 'datacenter-proc-v1-'+seed;
}
export function parseProceduralReference(input,selection='2'){
 if(typeof input!=='string')return null;
 const value=input.trim();
 if(value.startsWith('datacenter-'))return datacenterReference(value);
 if(value.startsWith('lab-'))return labReference(value);
 if(value.startsWith('warehouse-'))return warehouseReference(value);
 if(value.startsWith('facility-'))return facilityReference(value);
 if(selection==='datacenter-v1')return datacenterReference('datacenter-proc-v1-'+value);
 if(selection==='lab-v1')return labReference('lab-proc-v1-'+value);
 return selection==='warehouse-v1'?warehouseReference('warehouse-proc-v1-'+value):parseFacilityReference(value,Number(selection));
}
export function proceduralScenario(id){
 const ref=warehouseReference(id)||labReference(id)||datacenterReference(id);
 if(!ref)return facilityScenario(id);
 const level=ref.family==='datacenter'?makeDatacenterLevel(ref.seed):ref.family==='lab'?makeLabLevel(ref.seed):makeWarehouseLevel(ref.seed);
 return Object.freeze({...ref,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,procedural:true,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode,encounterTier,encounterSeed})=>makeLevel(level,makeSim,{mode,encounterTier,encounterSeed})});
}
