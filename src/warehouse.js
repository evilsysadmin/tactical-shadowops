// Authored warehouse scenario. The map itself lives in maps/warehouse.json;
// these exports keep the original names for callers and tests. Its own
// versioned identity keeps every Black Envelope operation code stable.
import {makeSim} from './sim.js';
import {levelById,makeLevel} from './levels.js';
const level=levelById('warehouse-v1');
export const WAREHOUSE_ID=level.id;
export const WAREHOUSE_MAP=level.grid;
export const WAREHOUSE_FURNITURE=level.furniture;
export const WAREHOUSE_PATROLS=level.patrols;
export const WAREHOUSE_ROOMS=level.rooms;
export const WAREHOUSE_SECURITY=level.security;
export function makeWarehouse({mode='realtime'}={}){return makeLevel(level,makeSim,{mode});}
