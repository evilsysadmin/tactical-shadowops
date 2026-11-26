// Scenario registry: one place for identity, labels, factory and room labels.
// Black Envelope keeps its seeded operation codes; authored scenarios are fixed
// maps loaded from src/maps/*.json (see levels.js).
import {makeOperation} from './operation.js';
import {roomLabels} from './interior.js';
import {makeSim} from './sim.js';
import {LEVELS,makeLevel} from './levels.js';
export const BLACK_ENVELOPE_ID='black-envelope';
export const SCENARIOS=Object.freeze([
 {id:BLACK_ENVELOPE_ID,name:'Black Envelope',title:'BLACK ENVELOPE',subtitle:'Oficinas · Recuperación de expediente',seeded:true,button:'select-black-envelope',rooms:roomLabels,classicBestKey:'shadowops-rpg.black-envelope.best.v1',make:({mode,code,extraction,security})=>makeOperation(code,{mode,extraction,security})},
 ...LEVELS.map(level=>({id:level.id,name:level.name,title:level.title,subtitle:level.subtitle,seeded:false,button:level.button,rooms:level.rooms,classicBestKey:level.bestKey,make:({mode})=>makeLevel(level,makeSim,{mode})}))
].map(Object.freeze));
export const scenarioById=id=>SCENARIOS.find(s=>s.id===id)||SCENARIOS[0];
