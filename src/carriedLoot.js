import {salvageDefinition} from './missionSalvage.js';
export function carriedLoot(state,agent){
 const identity=agent?.serviceId??agent?.name;
 if(!identity)return [];
 const totals=new Map();
 for(const guard of state?.guards??[]){
  if(guard.hp!==0||!guard.searched||!guard.salvageRecovered||guard.recoveredBy!==identity||!Array.isArray(guard.recoveredEquipment))continue;
  for(const entry of guard.recoveredEquipment){
   const def=salvageDefinition(entry?.group,entry?.id);
   if(!def||!Number.isSafeInteger(entry.quantity)||entry.quantity<=0)continue;
   const key=entry.group+':'+entry.id,previous=totals.get(key);
   totals.set(key,{group:entry.group,id:entry.id,name:def.name,quantity:(previous?.quantity??0)+entry.quantity});
  }
 }
 return [...totals.values()];
}
