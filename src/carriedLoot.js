import {salvageDefinition,ownedRecoveredEntries} from './missionSalvage.js';
function projectCarriedLoot(state,agent,looseOnly){
 const identity=agent?.serviceId??agent?.name;
 if(!identity)return [];
 const totals=new Map();
 for(const [index,guard] of (state?.guards??[]).entries()){
  const reserved=new Map();
  if(looseOnly)for(const slot of Object.values(agent.loadout?.slots??{}))for(const [group,ref] of [['weapons',slot.lootWeapon],['accessories',slot.lootAccessory]]){
   if(ref?.guard!==index)continue;
   const k=group+':'+ref.id;reserved.set(k,(reserved.get(k)??0)+1);
  }
  for(const entry of ownedRecoveredEntries(guard,identity)){
   const def=salvageDefinition(entry?.group,entry?.id);
   if(!def||!Number.isSafeInteger(entry.quantity)||entry.quantity<=0)continue;
   const key=entry.group+':'+entry.id,previous=totals.get(key),used=Math.min(entry.quantity,reserved.get(key)??0),quantity=entry.quantity-used;
   reserved.set(key,(reserved.get(key)??0)-used);
   if(quantity)totals.set(key,{group:entry.group,id:entry.id,name:def.name,quantity:(previous?.quantity??0)+quantity});
  }
 }
 return [...totals.values()];
}

// Ownership totals include fitted objects. Storage views show loose objects only.
export const carriedLoot=(state,agent)=>projectCarriedLoot(state,agent,false);
export const looseCarriedLoot=(state,agent)=>projectCarriedLoot(state,agent,true);
