// Scenario registry: one place for identity, labels, factory and room labels.
// Black Envelope keeps its seeded operation codes; authored scenarios are fixed
// maps loaded from src/maps/*.json (see levels.js).
import {makeOperation} from './operation.js';
import {makeFacilityLevel} from './proceduralFacility.js';
import {makeSim} from './sim.js';
import {LEVELS,BLACK_ENVELOPE,makeLevel} from './levels.js';
export const BLACK_ENVELOPE_ID=BLACK_ENVELOPE.id;
export const SCENARIOS=Object.freeze([
 {id:BLACK_ENVELOPE.id,name:BLACK_ENVELOPE.name,title:BLACK_ENVELOPE.title,subtitle:BLACK_ENVELOPE.subtitle,seeded:true,button:BLACK_ENVELOPE.button,rooms:BLACK_ENVELOPE.rooms,classicBestKey:BLACK_ENVELOPE.bestKey,make:({mode,code,extraction,security})=>makeOperation(code,{mode,extraction,security})},
 ...LEVELS.filter(level=>!level.operations).map(level=>({id:level.id,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode})=>makeLevel(level,makeSim,{mode})}))
].map(Object.freeze));
export const facilityId=seed=>'facility-v1-'+seed;
export function facilitySeed(id){
 if(typeof id!=='string')return null;
 const match=/^facility-v1-(0|[1-9][0-9]{0,9})$/.exec(id);
 if(!match)return null;
 const seed=Number(match[1]);
 return seed<=0xffffffff?seed:null;
}
// Accept canonical numeric seeds or the corresponding shareable scenario ID.
export function parseFacilitySeed(value){
 if(typeof value!=='string')return null;
 const text=value.trim();
 return facilitySeed(text.startsWith('facility-v1-')?text:facilityId(text));
}
export function scenarioById(id){
 const authored=SCENARIOS.find(s=>s.id===id);
 if(authored)return authored;
 const seed=facilitySeed(id);
 if(seed===null)return SCENARIOS[0];
 const level=makeFacilityLevel(seed);
 return Object.freeze({id:level.id,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,procedural:true,seed,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode})=>makeLevel(level,makeSim,{mode})});
}
