// Scenario registry: one place for identity, labels, factory and room labels.
// Black Envelope keeps its seeded operation codes; authored scenarios are fixed
// maps loaded from src/maps/*.json (see levels.js).
import {makeOperation} from './operation.js';
import {proceduralScenario,facilityReference,formatFacilityReference,parseFacilityReference} from './facilityCatalog.js';
import {makeSim} from './sim.js';
import {LEVELS,BLACK_ENVELOPE,makeLevel} from './levels.js';
export const BLACK_ENVELOPE_ID=BLACK_ENVELOPE.id;
export const SCENARIOS=Object.freeze([
 {id:BLACK_ENVELOPE.id,name:BLACK_ENVELOPE.name,title:BLACK_ENVELOPE.title,subtitle:BLACK_ENVELOPE.subtitle,seeded:true,button:BLACK_ENVELOPE.button,rooms:BLACK_ENVELOPE.rooms,classicBestKey:BLACK_ENVELOPE.bestKey,make:({mode,code,extraction,security,encounterTier,encounterSeed,extraMelee})=>makeOperation(code,{mode,extraction,security,encounterTier,encounterSeed,extraMelee})},
 ...LEVELS.filter(level=>!level.operations).map(level=>({id:level.id,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode,rescue,plan,patrolsLate,contractRequiresIntel,encounterTier,encounterSeed,civilians,extraMelee})=>makeLevel(level,makeSim,{mode,rescue,plan,patrolsLate,contractRequiresIntel,encounterTier,encounterSeed,civilians,extraMelee})}))
].map(Object.freeze));
// Keep the legacy v1 helper contract for callers sharing older seeds.
export const facilityId=seed=>formatFacilityReference(seed,1);
export const facilitySeed=id=>facilityReference(id)?.version===1?facilityReference(id).seed:null;
export const parseFacilitySeed=value=>parseFacilityReference(value,1)?.version===1?parseFacilityReference(value,1).seed:null;
export const scenarioById=id=>SCENARIOS.find(s=>s.id===id)||proceduralScenario(id)||SCENARIOS[0];
