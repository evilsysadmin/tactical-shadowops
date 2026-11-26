// Authored technical laboratory / data centre. The map lives in maps/lab.json.
// Tactical intent: server racks form cover lanes in the hall, benches break
// the corridor sightline, the clean lab has a single sensor-watched door and
// the security office terminal (bottom right) disables both sensors.
import {makeSim} from './sim.js';
import {levelById,makeLevel} from './levels.js';
const level=levelById('lab-v1');
export const LAB_ID=level.id;
export const LAB_MAP=level.grid;
export const LAB_FURNITURE=level.furniture;
export const LAB_PATROLS=level.patrols;
export const LAB_ROOMS=level.rooms;
export const LAB_SECURITY=level.security;
export function makeLab({mode='realtime'}={}){return makeLevel(level,makeSim,{mode});}
