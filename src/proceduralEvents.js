import {connectedFacilityBlueprint} from './proceduralConnected.js';
import {mulberry32} from './operation.js';
import {parseLevel} from './levels.js';

// V5 adds fictional scenario events without advancing any older seed stream.
export function eventFacilityBlueprint(seed){
 const base=connectedFacilityBlueprint(seed);
 const random=mulberry32((seed^0x73ac21b9)>>>0);
 const int=(min,max)=>min+Math.floor(random()*(max-min+1));
 const variant=int(0,3);
 const intel={...base.intel};
 if(variant&1)intel.expiresAtRound=int(18,22);
 const zones=[['office','Control'],['datacenter','Servidores'],['archive','Archivo'],['cleanroom','Investigación']];
 let powerEvent;
 if(variant&2){
  const [zone,label]=zones[int(0,zones.length-1)],startRound=int(5,9);
  powerEvent={startRound,endRound:startRound+int(2,3),label,zones:[zone]};
 }
 return {...base,id:'facility-v5-'+seed,name:'Operación dinámica '+seed,title:'OPERACIÓN DINÁMICA '+seed,
  subtitle:'Instalación procedural · Eventos variables por turnos',
  bestKey:'tactical-shadowops.facility.v5.'+seed,intel,...(powerEvent?{powerEvent}:{})};
}
export const makeEventFacilityLevel=seed=>parseLevel(eventFacilityBlueprint(seed));
