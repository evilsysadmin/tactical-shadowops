// Scenario registry: one place for identity, labels, factory and room labels.
// Black Envelope keeps its seeded operation codes; authored scenarios are fixed.
import {makeOperation} from './operation.js';
import {roomLabels} from './interior.js';
import {makeWarehouse,WAREHOUSE_ID,WAREHOUSE_ROOMS} from './warehouse.js';
import {makeLab,LAB_ID,LAB_ROOMS} from './lab.js';
export const BLACK_ENVELOPE_ID='black-envelope';
export const SCENARIOS=Object.freeze([
 {id:BLACK_ENVELOPE_ID,name:'Black Envelope',title:'BLACK ENVELOPE',subtitle:'Oficinas · Recuperación de expediente',seeded:true,button:'select-black-envelope',rooms:roomLabels,classicBestKey:'shadowops-rpg.black-envelope.best.v1',make:({mode,code,extraction,security})=>makeOperation(code,{mode,extraction,security})},
 {id:WAREHOUSE_ID,name:'Almacén industrial',title:'ALMACÉN INDUSTRIAL',subtitle:'Instalaciones industriales · Recuperación de expediente',seeded:false,button:'select-warehouse',rooms:WAREHOUSE_ROOMS,classicBestKey:'tactical-shadowops.warehouse.best.v1',make:({mode})=>makeWarehouse({mode})},
 {id:LAB_ID,name:'Laboratorio Helix',title:'LABORATORIO HELIX',subtitle:'Centro de datos · Sensores y sala limpia',seeded:false,button:'select-lab',rooms:LAB_ROOMS,classicBestKey:'tactical-shadowops.lab.best.v1',make:({mode})=>makeLab({mode})}
].map(Object.freeze));
export const scenarioById=id=>SCENARIOS.find(s=>s.id===id)||SCENARIOS[0];
