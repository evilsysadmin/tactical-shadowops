import {lootAppearanceSeed,validLootAppearanceSeed} from './lootAppearance.js';
import {visibleWeaponArtModel} from './equipmentMarkings.js';
import {guardInventory,recoveredWeaponConditions,makeRecoveredObjects,salvageDefinition,salvageDisplayName} from './missionSalvage.js';
import {itemLoad} from './carriedLoad.js';
import {conditionImpression} from './weaponConditionEffects.js';
import {inventoryTransferPlan} from './inventoryTransfer.js';

// Pure game inventory partition. Once opened, remaining identities are
// authoritative; a previously emptied source cannot regenerate its contents.
export function bodyLootObjects(index,guard){
 if(Object.hasOwn(guard,'remainingLoot'))return Array.isArray(guard.remainingLoot)?guard.remainingLoot:[];
 if(guard.searched)return [];
 const objects=makeRecoveredObjects(index,'source',guardInventory(index,guard).equipment,recoveredWeaponConditions(index,guard))??[];
 return objects.map(o=>{
  const slot=guard.bodySlots?.equipment?.[o.group+':'+o.id];
  const seed=o.group==='weapons'?lootAppearanceSeed(guard.appearanceScope,o.uid):null;
  return {...o,...(validBodyLootSlot(slot)?{slot}:{}),...(seed!==null?{appearanceSeed:seed}:{})};
 });
}
const bodySlots=new Set(['head','hands','vest','holster','belt','pockets','backpack']);
const validBodyLootSlot=slot=>bodySlots.has(slot);
export function bodyLootConsumableSlots(guard,available){
 const slots={};
 for(const key of ['rounds','keycards','medkit','jammer']){
  const slot=guard?.bodySlots?.consumables?.[key];
  if(available?.[key]&&validBodyLootSlot(slot))slots[key]=slot;
 }
 return slots;
}
export function bodyLootChoices(objects){
 return objects.map(o=>{const artId=o.group==='accessories'?o.id:o.group==='weapons'?visibleWeaponArtModel(o.id,o.markingVisibility):null;return {uid:o.uid,name:salvageDisplayName(o.group,o.id,o.markingVisibility)||'Objeto sin identificar',load:itemLoad(o.group,o.id),group:o.group,...(validBodyLootSlot(o.slot)?{slot:o.slot}:{}),artId,...(o.group==='weapons'&&conditionImpression(o.condition)?{impression:conditionImpression(o.condition)}:{}),...(o.group==='weapons'&&artId&&validLootAppearanceSeed(o.appearanceSeed)?{appearanceSeed:o.appearanceSeed}:{})};});
}
export function bodyLootPartition(objects,ids,freeLoad,owner,allowEmpty=false){
 const source=objects.map(o=>({id:o.uid,load:itemLoad(o.group,o.id),object:o}));
 if(!source.every(o=>salvageDefinition(o.object.group,o.object.id)))return {ok:false,reason:'invalid'};
 if(ids===null&&!source.length||allowEmpty&&Array.isArray(ids)&&ids.length===0)return {ok:true,taken:[],remaining:objects.map(o=>({...o}))};
 const plan=inventoryTransferPlan(source,ids??source.map(o=>o.id),Math.max(0,freeLoad));
 if(!plan.ok)return plan;
 return {ok:true,taken:plan.taken.map(({object})=>({...object,owner,finder:owner})),remaining:plan.remaining.map(({object})=>({...object}))};
}
export function lootEntries(objects){
 const totals=new Map();
 for(const {group,id} of objects){const key=group+':'+id,prev=totals.get(key);totals.set(key,{group,id,quantity:(prev?.quantity??0)+1});}
 return [...totals.values()];
}

// Consumables are chosen separately from recovered equipment identities.
// Omitted selection retains the legacy engine API; the picker always sends explicit quantities.
export function bodyConsumablePlan(inventory,canTakeMedkit,selection,canTakeJammer=false,activeCaliber=null){
 const compatible=!inventory.roundsCaliber||inventory.roundsCaliber===activeCaliber;
 const available={rounds:compatible?inventory.rounds:0,keycards:inventory.keycards,medkit:inventory.medkits>0&&canTakeMedkit,...(inventory.jammers===1&&canTakeJammer?{jammer:true}:{})};
 const explicit=selection!==undefined;
 const take=explicit?selection:{rounds:available.rounds,keycards:available.keycards,medkit:available.medkit};
 if(!take||typeof take!=='object'||Array.isArray(take)||!Number.isSafeInteger(take.rounds)||take.rounds<0||take.rounds>available.rounds||!Number.isSafeInteger(take.keycards)||take.keycards<0||take.keycards>available.keycards||typeof take.medkit!=='boolean'||take.medkit&&!available.medkit||(take.jammer!==undefined&&typeof take.jammer!=='boolean')||take.jammer&&!available.jammer)return {ok:false,available};
 return {ok:true,available,rounds:take.rounds,keycards:take.keycards,medkit:take.medkit,...(take.jammer===true?{jammer:true}:{}),any:take.rounds>0||take.keycards>0||take.medkit||take.jammer===true};
}
