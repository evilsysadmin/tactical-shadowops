import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {accessoryDefinition} from './accessoryCatalog.js';

// Prototype fictional guard inventory: stable for a given roster position.
// A search records recovery once; the wallet changes only on extraction.
const weapons=['sidearm','glock17','sidearm','mp5'];
const accessories=['optic','extended-mag','suppressor'];
const item=(group,id,quantity=1)=>({group,id,quantity});
export function guardSalvage(index){
 if(!Number.isSafeInteger(index)||index<0)return [];
 const items=[item('weapons',weapons[index%weapons.length])];
 if(index%3===2)items.push(item('accessories',accessories[Math.floor(index/3)%accessories.length]));
 return items;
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
  for(const entry of guardSalvage(index))collect(entry);
 }
 if(state?.objectiveSalvageRecovered===true)for(const entry of objectiveSalvage('primary'))collect(entry);
 if(state?.intelSalvageRecovered===true&&state.intel?.collected===true)for(const entry of objectiveSalvage('intel'))collect(entry);
 return [...totals.values()];
}
export function salvageLabel(items=[]){
 return items.map(({group,id,quantity})=>{const def=salvageDefinition(group,id);return def?def.name+(quantity>1?' ×'+quantity:''):'';}).filter(Boolean).join(' · ');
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
