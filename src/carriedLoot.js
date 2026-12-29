import {lootSources} from './lootSources.js';
import {salvageDefinition,ownedRecoveredEntries,explicitRecoveredObjects} from './missionSalvage.js';
import {validMarkingVisibility} from './equipmentMarkings.js';
// Aggregate actions are still model-based. Never display more information
// than the least readable unit in a group; the container view is individual.
const levels=['none','brand','full'];
function combinedMarking(a,b){return levels[Math.min(levels.indexOf(a??'full'),levels.indexOf(b??'full'))];}
function projectCarriedLoot(state,agent,looseOnly){
 const identity=agent?.serviceId??agent?.name;
 if(!identity)return [];
 const totals=new Map();
 for(const [index,guard] of lootSources(state).entries()){
  const reserved=new Map();
  if(looseOnly)for(const slot of Object.values(agent.loadout?.slots??{}))for(const [group,ref] of [['weapons',slot.lootWeapon],['accessories',slot.lootAccessory]]){
   if(ref?.guard!==index)continue;
   const k=group+':'+ref.id;reserved.set(k,(reserved.get(k)??0)+1);
  }
  const entries=guard.hp===0&&guard.searched===true&&guard.salvageRecovered===true&&Object.hasOwn(guard,'recoveredObjects')?explicitRecoveredObjects(guard).filter(o=>o.owner===identity).map(o=>({...o,quantity:1})):ownedRecoveredEntries(guard,identity);
  for(const entry of entries){
   const def=salvageDefinition(entry?.group,entry?.id);
   if(!def||!Number.isSafeInteger(entry.quantity)||entry.quantity<=0)continue;
   const key=entry.group+':'+entry.id,previous=totals.get(key),used=Math.min(entry.quantity,reserved.get(key)??0),quantity=entry.quantity-used;
   reserved.set(key,(reserved.get(key)??0)-used);
   if(quantity){
    const visibility=entry.group==='weapons'&&(previous?.markingVisibility!==undefined||entry.markingVisibility!==undefined)?combinedMarking(previous?.markingVisibility,validMarkingVisibility(entry.markingVisibility)?entry.markingVisibility:entry.markingVisibility===undefined?'full':'none'):undefined;
    totals.set(key,{group:entry.group,id:entry.id,name:def.name,quantity:(previous?.quantity??0)+quantity,...(visibility!==undefined?{markingVisibility:visibility}:{})});
   }
  }
 }
 return [...totals.values()];
}

// Ownership totals include fitted objects. Storage views show loose objects only.
export const carriedLoot=(state,agent)=>projectCarriedLoot(state,agent,false);
export const looseCarriedLoot=(state,agent)=>projectCarriedLoot(state,agent,true);
