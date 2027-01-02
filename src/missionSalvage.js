import {ammoQuality} from './ammunitionCatalog.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
import {LEGACY_SALVAGE_CONDITION,MAX_WEAPON_INSTANCES,validSalvageFinder} from './weaponInstances.js';
import {unanalysedWeaponLabel,validMarkingVisibility,visibleWeaponArtModel} from './equipmentMarkings.js';
import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {accessoryDefinition} from './accessoryCatalog.js';
import {createEnemyProfile} from './enemyProfiles.js';

// Old snapshots had no inventory. Keep their original deterministic loot
// contract only for that legacy shape, never for a new explicit empty inventory.
const item=(group,id,quantity=1)=>({group,id,quantity});
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function guardInventory(index,guard){
 const source=guard&&Object.hasOwn(guard,'inventory')?guard.inventory:createEnemyProfile(index)?.inventory;
 return {equipment:Array.isArray(source?.equipment)?source.equipment.filter(e=>salvageDefinition(e?.group,e?.id)&&Number.isSafeInteger(e.quantity)&&e.quantity>0).map(e=>({...e})):[],rounds:count(source?.rounds),...(typeof source?.roundsCaliber==='string'?{roundsCaliber:source.roundsCaliber}:{}),...(ammoQuality(source?.roundsQuality)?{roundsQuality:source.roundsQuality}:{}),keycards:count(source?.keycards),medkits:count(source?.medkits),...(guard&&Object.hasOwn(guard,'inventory')&&source?.jammers===1?{jammers:1}:{})};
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
export function objectiveSalvage(kind,state=null){
 // A contract deals its own luck when the crew goes in (contractCache.js).
 if(state?.contractCache)return kind==='primary'&&accessoryDefinition(state.contractCache.find)?[item('accessories',state.contractCache.find)]:[];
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
  const recovered=Object.hasOwn(guard,'recoveredObjects')?explicitRecoveredObjects(guard).map(({group,id})=>({group,id,quantity:1})):Array.isArray(guard.recoveredEquipment)?guard.recoveredEquipment:guardSalvage(index,guard);
  for(const entry of recovered)if(salvageDefinition(entry?.group,entry?.id)&&Number.isSafeInteger(entry.quantity)&&entry.quantity>0)collect(entry);
 }
 if(state?.objectiveSalvageRecovered===true)for(const entry of objectiveSalvage('primary',state))collect(entry);
 if(state?.intelSalvageRecovered===true&&state.intel?.collected===true)for(const entry of objectiveSalvage('intel',state))collect(entry);
 return [...totals.values()];
}
export function salvageLabel(items=[]){
 return items.map(({group,id,quantity})=>{const def=salvageDefinition(group,id);return def?def.name+(quantity>1?' ×'+quantity:''):'';}).filter(Boolean).join(' · ');
}
// Readable markings are observable; technical characteristics remain unknown.
export function salvageDisplayName(group,id,markingVisibility){
 const def=salvageDefinition(group,id);
 return def?(group==='weapons'?unanalysedWeaponLabel(id,markingVisibility):def.name):'';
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
  const marks=source?.weaponMarkings?.[entry.id];
  const valid=Array.isArray(marks)&&marks.length===entry.quantity&&marks.every(validMarkingVisibility);
  for(const [i,condition] of values.entries())result.push({model:entry.id,condition,...(valid?{markingVisibility:marks[i]}:{})});
 }
 return result;
}
export function collectedWeaponConditions(state){
 return (state?.guards??[]).flatMap(g=>{
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true)return [];
  if(Object.hasOwn(g,'recoveredObjects'))return explicitRecoveredObjects(g).filter(e=>e.group==='weapons'&&e.condition!==undefined).map(e=>({model:e.id,condition:e.condition,...(e.markingVisibility!==undefined?{markingVisibility:e.markingVisibility}:{})}));
  return Array.isArray(g.recoveredWeaponConditions)?g.recoveredWeaponConditions:[];
 });
}

// Settlement records include an explicit placeholder for missing condition,
// so a later identical model's finder/condition cannot shift to another serial.
export function collectedWeaponSettlementRecords(state){
 const records=[];
 const actors=new Map((state?.agents??[]).map(a=>[a.serviceId??a.name,a.name]));
 for(const [index,g] of (state?.guards??[]).entries()){
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true)continue;
  if(Object.hasOwn(g,'recoveredObjects')){
   for(const e of explicitRecoveredObjects(g)){
    if(e.group!=='weapons')continue;
    const finder={id:e.finder,name:actors.get(e.finder)};
    records.push({model:e.id,condition:e.condition??LEGACY_SALVAGE_CONDITION,...(e.markingVisibility!==undefined?{markingVisibility:e.markingVisibility}:{}),...(validSalvageFinder(finder)?{salvageFinder:finder}:{}),...(validLootAppearanceSeed(e.appearanceSeed)?{appearanceSeed:e.appearanceSeed}:{})});
   }
   continue;
  }
  const entries=Array.isArray(g.recoveredEquipment)?g.recoveredEquipment:guardSalvage(index,g);
  const old=Array.isArray(g.recoveredWeaponConditions)?g.recoveredWeaponConditions:[];
  const queues=new Map();
  for(const entry of old){const q=queues.get(entry?.model)??[];q.push(entry);queues.set(entry?.model,q);}
  for(const e of entries){
   if(e?.group!=='weapons'||!salvageDefinition(e.group,e.id)||!Number.isSafeInteger(e.quantity)||e.quantity<1)continue;
   if(e.quantity>MAX_WEAPON_INSTANCES-records.length)return collectedWeaponConditions(state);
   for(let n=0;n<e.quantity;n++){
    const source=queues.get(e.id)?.shift();
    records.push(source??{model:e.id,condition:LEGACY_SALVAGE_CONDITION});
   }
  }
  // Retain the old fail-closed behavior for surplus legacy condition records.
  for(const q of queues.values())for(const entry of q)records.push(entry);
 }
 return records.some(r=>r?.salvageFinder||validLootAppearanceSeed(r?.appearanceSeed))?records:collectedWeaponConditions(state);
}

// Individual fictional inventory objects. The new shape is authoritative;
// old saved missions retain their existing count-based representation.
export function makeRecoveredObjects(index,owner,entries,conditions=[]){
 if(!Number.isSafeInteger(index)||index<0||typeof owner!=='string'||!owner||!Array.isArray(entries))return null;
 const result=[],queues=new Map();
 for(const entry of conditions){
  if(!entry||!Number.isSafeInteger(entry.condition)||entry.condition<0||entry.condition>100)continue;
  const q=queues.get(entry.model)??[];q.push(entry);queues.set(entry.model,q);
 }
 for(const entry of entries){
  if(!salvageDefinition(entry?.group,entry?.id)||!Number.isSafeInteger(entry.quantity)||entry.quantity<1||entry.quantity>1024-result.length)return null;
  for(let n=0;n<entry.quantity;n++){
   const source=entry.group==='weapons'?queues.get(entry.id)?.shift():undefined;
   result.push({uid:'body:'+index+':'+result.length,owner,group:entry.group,id:entry.id,...(source?{condition:source.condition}:{}),...(validMarkingVisibility(source?.markingVisibility)?{markingVisibility:source.markingVisibility}:{})});
  }
 }
 return result;
}
export function explicitRecoveredObjects(guard){
 if(!Array.isArray(guard?.recoveredObjects)||guard.recoveredObjects.length>1024)return [];
 const ids=new Set(),result=[];
 for(const item of guard.recoveredObjects){
  if(!item||typeof item.uid!=='string'||!item.uid||ids.has(item.uid)||typeof item.owner!=='string'||!item.owner||!salvageDefinition(item.group,item.id))return [];
  if(item.condition!==undefined&&(!Number.isSafeInteger(item.condition)||item.condition<0||item.condition>100))return [];
  if(item.appearanceSeed!==undefined&&(item.group!=='weapons'||!validLootAppearanceSeed(item.appearanceSeed)))return [];
  if(item.markingVisibility!==undefined&&(item.group!=='weapons'||!validMarkingVisibility(item.markingVisibility)))return [];
  ids.add(item.uid);result.push(item);
 }
 return result;
}
export function ownedRecoveredEntries(guard,owner){
 if(guard?.hp!==0||guard.searched!==true||guard.salvageRecovered!==true||!owner)return [];
 if(Object.hasOwn(guard,'recoveredObjects'))return explicitRecoveredObjects(guard).filter(e=>e.owner===owner).map(({group,id})=>({group,id,quantity:1}));
 return guard.recoveredBy===owner&&Array.isArray(guard.recoveredEquipment)?guard.recoveredEquipment:[];
}

// Display-only debrief. Group by observable labels, never by hidden model.
// Keep settlement counts and technical condition records untouched, including
// on failure where settlement intentionally omits the condition records.
export function collectedSalvageRows(state){
 const counts=new Map();
 const add=(group,id,quantity,markingVisibility)=>{
  const name=salvageDisplayName(group,id,markingVisibility);
  if(!name||!Number.isSafeInteger(quantity)||quantity<=0)return;
  // Do not infer a model from absent, partial or unreadable markings.
  const artId=group==='accessories'?id:visibleWeaponArtModel(id,markingVisibility);
  const previous=counts.get(name);
  if(previous){previous.quantity+=quantity;if(previous.group!==group||previous.artId!==artId)previous.artId=null;}
  else counts.set(name,{name,quantity,group,artId});
 };
 for(const [index,g] of (state?.guards??[]).entries()){
  if(g.hp!==0||g.searched!==true||g.salvageRecovered!==true)continue;
  if(Object.hasOwn(g,'recoveredObjects')){
   for(const o of explicitRecoveredObjects(g))add(o.group,o.id,1,o.markingVisibility);
   continue;
  }
  const entries=Array.isArray(g.recoveredEquipment)?g.recoveredEquipment:guardSalvage(index,g);
  for(const e of entries){
   if(e.group!=='weapons'){add(e.group,e.id,e.quantity);continue;}
   const records=Array.isArray(g.recoveredWeaponConditions)?g.recoveredWeaponConditions.filter(c=>c?.model===e.id):[];
   if(!Number.isSafeInteger(e.quantity)||e.quantity<=0)continue;
   const marked=records.slice(0,e.quantity);
   for(const c of marked)add(e.group,e.id,1,validMarkingVisibility(c.markingVisibility)?c.markingVisibility:undefined);
   add(e.group,e.id,e.quantity-marked.length);
  }
 }
 if(state?.objectiveSalvageRecovered===true)for(const e of objectiveSalvage('primary',state))add(e.group,e.id,e.quantity);
 if(state?.intelSalvageRecovered===true&&state.intel?.collected===true)for(const e of objectiveSalvage('intel',state))add(e.group,e.id,e.quantity);
 return [...counts.values()];
}
export function collectedSalvageDisplay(state){
 return collectedSalvageRows(state).map(({name,quantity})=>name+(quantity>1?' ×'+quantity:'')).join(' · ');
}
