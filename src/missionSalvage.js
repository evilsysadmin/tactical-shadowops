import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {accessoryDefinition} from './accessoryCatalog.js';
import {createEnemyProfile} from './enemyProfiles.js';

// Old snapshots had no inventory. Keep their original deterministic loot
// contract only for that legacy shape, never for a new explicit empty inventory.
const item=(group,id,quantity=1)=>({group,id,quantity});
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function guardInventory(index,guard){
 const source=guard&&Object.hasOwn(guard,'inventory')?guard.inventory:createEnemyProfile(index)?.inventory;
 return {equipment:Array.isArray(source?.equipment)?source.equipment.filter(e=>salvageDefinition(e?.group,e?.id)&&Number.isSafeInteger(e.quantity)&&e.quantity>0).map(e=>({...e})):[],rounds:count(source?.rounds),keycards:count(source?.keycards),medkits:count(source?.medkits)};
}
export function guardSalvage(index,guard){
 return guardInventory(index,guard).equipment;
}
export function salvageDefinition(group,id){
 if(group==='weapons'&&id!==STARTER_WEAPON.id)return weaponDefinition(id);
 if(group==='accessories')return accessoryDefinition(id);
 return null;
}
// Fictional material recovered alongside existing mission objectives.
// No combat requirement and no extra reward merely for a neutralization.
export function objectiveSalvage(kind){
 if(kind==='primary')return [item('accessories','optic')];
 if(kind==='intel')return [item('accessories','extended-mag')];
 return [];
}
export function collectedSalvage(state){
 const totals=new Map();
 const collect=entry=>{
  const key=entry.group+':'+entry.id,previous=totals.get(key);
  totals.set(key,{...entry,quantity:(previous?.quantity??0)+entry.quantity});
 };
 for(const [index,guard] of (state?.guards??[]).entries()){
  if(guard.hp!==0||guard.searched!==true||guard.salvageRecovered!==true)continue;
  // New searches persist the exact transferred equipment; old snapshots
  // retain their pre-existing legacy recovery. No fallback for explicit inventory.
  const recovered=Array.isArray(guard.recoveredEquipment)?guard.recoveredEquipment:guardSalvage(index,guard);
  for(const entry of recovered)if(salvageDefinition(entry?.group,entry?.id)&&Number.isSafeInteger(entry.quantity)&&entry.quantity>0)collect(entry);
 }
 if(state?.objectiveSalvageRecovered===true)for(const entry of objectiveSalvage('primary'))collect(entry);
 if(state?.intelSalvageRecovered===true&&state.intel?.collected===true)for(const entry of objectiveSalvage('intel'))collect(entry);
 return [...totals.values()];
}
export function salvageLabel(items=[]){
 return items.map(({group,id,quantity})=>{const def=salvageDefinition(group,id);return def?def.name+(quantity>1?' ×'+quantity:''):'';}).filter(Boolean).join(' · ');
}
// Player-facing recovery labels never disclose a newly recovered weapon model.
// Keep salvageLabel and the underlying item IDs intact for non-display callers.
export function salvageDisplayName(group,id){
 const def=salvageDefinition(group,id);
 return def?(group==='weapons'?'Arma sin identificar':def.name):'';
}
export function salvageDisplayLabel(items=[]){
 return items.map(({group,id,quantity})=>{const name=salvageDisplayName(group,id);return name?name+(quantity>1?' ×'+quantity:''):'';}).filter(Boolean).join(' · ');
}
// Immutable projection. Invalid IDs, counts or overflow cannot grant stock.
// The caller commits stock, credits and the run ID in the same wallet write.
export function addExtractedSalvage(units,items=[]){
 if(!Array.isArray(items))return null;
 const next={weapons:{...units.weapons},accessories:{...units.accessories}};
 for(const entry of items){
  const {group,id,quantity}=entry??{};
  if(!salvageDefinition(group,id)||!Number.isSafeInteger(quantity)||quantity<=0)return null;
  const total=(next[group][id]??0)+quantity;
  if(!Number.isSafeInteger(total))return null;
  next[group][id]=total;
 }
 return next;
}

// Conditions are not part of the public search preview. Record only the
// condition of equipment actually transferred from this enemy's inventory.
export function recoveredWeaponConditions(index,guard){
 const source=guard&&Object.hasOwn(guard,'inventory')?guard.inventory:createEnemyProfile(index)?.inventory;
 const result=[];
 for(const entry of guardSalvage(index,guard)){
  if(entry.group!=='weapons')continue;
  const values=source?.weaponConditions?.[entry.id];
  if(!Array.isArray(values)||values.length!==entry.quantity||!values.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100))continue;
  for(const condition of values)result.push({model:entry.id,condition});
 }
 return result;
}
export function collectedWeaponConditions(state){
 return (state?.guards??[]).flatMap(g=>g.hp===0&&g.searched===true&&g.salvageRecovered===true&&Array.isArray(g.recoveredWeaponConditions)?g.recoveredWeaponConditions:[]);
}
