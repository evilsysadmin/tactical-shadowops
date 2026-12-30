import {validPolish} from './weaponWear.js';
import {STARTER_WEAPON} from './loadout.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
import {validWeaponNickname} from './weaponNickname.js';
import {validWeaponTag} from './weaponTag.js';
import {validWeaponTraits,rollSalvageTraits} from './weaponTraits.js';
import {validWeaponConfiguration} from './weaponConfiguration.js';
import {validSpecialEdition} from './nexoSpecialEdition.js';
import {validMarkingVisibility} from './equipmentMarkings.js';
import {validWeaponServiceRecord} from './weaponServiceValidation.js';
// Fictional game inventory, not specifications of real equipment.
// One durable identity per owned unit. Never replace a damaged unit with
// a fresh instance merely because a saved count or slot changes.
export const MAX_WEAPON_INSTANCES=1024;
const safeCondition=n=>Number.isSafeInteger(n)&&n>=0&&n<=100;
export const validSalvageFinder=f=>!!f&&typeof f==='object'&&!Array.isArray(f)&&typeof f.id==='string'&&f.id.length>0&&f.id.length<=128&&typeof f.name==='string'&&f.name.length>0&&f.name.length<=128;
function countEntries(counts){
 if(!counts||typeof counts!=='object'||Array.isArray(counts))return null;
 const entries=Object.entries(counts).sort(([a],[b])=>a<b?-1:a>b?1:0);
 let total=0;
 for(const [model,n] of entries){
  if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(model)||!Number.isSafeInteger(n)||n<=0||n>MAX_WEAPON_INSTANCES-total)return null;
  total+=n;
 }
 return entries;
}
export function validateWeaponInstances(counts,ledger){
 const entries=countEntries(counts);
 if(!entries||ledger?.version!==1||!Number.isSafeInteger(ledger.nextSerial)||ledger.nextSerial<1||!Array.isArray(ledger.items)||ledger.items.length>MAX_WEAPON_INSTANCES)return false;
 const expected=new Map(entries),seen=new Set(),editions=new Set();
 for(const item of ledger.items){
  if(!item||!Number.isSafeInteger(item.serial)||item.serial<1||item.serial>=ledger.nextSerial||seen.has(item.serial)||!safeCondition(item.condition)||(Object.hasOwn(item,'identified')&&typeof item.identified!=='boolean')||(Object.hasOwn(item,'markingVisibility')&&!validMarkingVisibility(item.markingVisibility))||!expected.has(item.model))return false;
  if(Object.hasOwn(item,'appearanceSeed')&&!validLootAppearanceSeed(item.appearanceSeed))return false;
  if(Object.hasOwn(item,'nickname')&&!validWeaponNickname(item.nickname))return false;
  if(Object.hasOwn(item,'magazineOut')&&item.magazineOut!==true)return false;
  if(Object.hasOwn(item,'polish')&&!validPolish(item.polish))return false;
  if(Object.hasOwn(item,'tag')&&!validWeaponTag(item.tag))return false;
  if(Object.hasOwn(item,'traits')&&(!validWeaponTraits(item.traits)||!item.traits.length))return false;
  if(Object.hasOwn(item,'configuration')&&!validWeaponConfiguration(item.configuration))return false;
  if(Object.hasOwn(item,'salvageFinder')&&!validSalvageFinder(item.salvageFinder))return false;
  if(Object.hasOwn(item,'serviceRecord')&&!validWeaponServiceRecord(item.serviceRecord))return false;
  if(Object.hasOwn(item,'salvageRun')&&(!Number.isSafeInteger(item.salvageRun)||item.salvageRun<1))return false;
  if(Object.hasOwn(item,'edition')){if(!validSpecialEdition(item.edition,item.model)||editions.has(item.edition.sourceRun))return false;editions.add(item.edition.sourceRun);}
  seen.add(item.serial);expected.set(item.model,expected.get(item.model)-1);
 }
 return [...expected.values()].every(n=>n===0);
}
// The crew starts with pocket pistols that have seen better days.
export const STARTER_CONDITION=Object.freeze([66,58]);
// Saves from before that kept their first pistols like new. No bench goes past
// 95, so one above it is such a leftover, never work the player paid for.
export function ageStarterWeapons(ledger){
 let n=0;const mint=item=>item.model===STARTER_WEAPON.id&&item.condition>95&&!item.salvageRun;
 return ledger.items.some(mint)?{...ledger,items:ledger.items.map(item=>mint(item)?{...item,condition:STARTER_CONDITION[n++%STARTER_CONDITION.length]}:item)}:ledger;
}
export function initializeWeaponInstances(counts,existing){
 const entries=countEntries(counts);
 if(!entries)return {ok:false,reason:'invalid-stock'};
 if(existing!==undefined)return validateWeaponInstances(counts,existing)?{ok:true,ledger:existing}:{ok:false,reason:'invalid-ledger'};
 const items=[];
 for(const [model,n] of entries)for(let i=0;i<n;i++)items.push({serial:items.length+1,model,condition:model===STARTER_WEAPON.id?STARTER_CONDITION[i%STARTER_CONDITION.length]:100});
 return {ok:true,ledger:{version:1,nextSerial:items.length+1,items}};
}
export function wearWeaponInstance(counts,ledger,serial,expectedCondition,loss){
 if(!validateWeaponInstances(counts,ledger))return {ok:false,reason:'invalid-ledger'};
 if(!Number.isSafeInteger(loss)||loss<0||loss>100)return {ok:false,reason:'invalid-wear'};
 const unit=ledger.items.find(i=>i.serial===serial);
 if(!unit)return {ok:false,reason:'unknown-unit'};
 if(unit.condition!==expectedCondition)return {ok:false,reason:'stale'};
 return {ok:true,ledger:{...ledger,items:ledger.items.map(i=>i.serial===serial?{...i,condition:Math.max(0,i.condition-loss)}:i)}};
}
// Shared thresholds for the condition label and native condition meter.
export const WEAPON_CONDITION_THRESHOLDS=Object.freeze({critical:25,deteriorated:50,operational:80});
export function weaponConditionLabel(condition){
 if(!safeCondition(condition))return 'Desconocido';
 if(condition===0)return 'Inutilizable';
 if(condition<WEAPON_CONDITION_THRESHOLDS.critical)return 'Crítico';
 if(condition<WEAPON_CONDITION_THRESHOLDS.deteriorated)return 'Deteriorado';
 if(condition<WEAPON_CONDITION_THRESHOLDS.operational)return 'Usado';
 return 'Operativo';
}

// Stock transactions only. Until assignment uses serials, do not expose
// individual sale or live wear; removing a unit uses a stable last-in rule.
export function reconcileWeaponInstances(before,after,ledger,protectedSerials=[]){
 if(!validateWeaponInstances(before,ledger)||!countEntries(after))return {ok:false,reason:'invalid-ledger'};
 const items=[...ledger.items],protectedSet=new Set(protectedSerials);let nextSerial=ledger.nextSerial;
 for(const [model,oldCount] of Object.entries(before)){
  const removed=oldCount-(after[model]??0);
  if(removed<=0)continue;
  const serials=items.filter(i=>i.model===model&&!protectedSet.has(i.serial)).sort((a,b)=>b.serial-a.serial).slice(0,removed).map(i=>i.serial);
  if(serials.length!==removed)return {ok:false,reason:'equipped'};
  for(const serial of serials)items.splice(items.findIndex(i=>i.serial===serial),1);
 }
 for(const [model,newCount] of countEntries(after)){
  const added=newCount-(before[model]??0);
  for(let n=0;n<added;n++){
   if(nextSerial>=Number.MAX_SAFE_INTEGER)return {ok:false,reason:'overflow'};
   items.push({serial:nextSerial++,model,condition:100});
  }
 }
 const next={version:1,nextSerial,items};
 return validateWeaponInstances(after,next)?{ok:true,ledger:next}:{ok:false,reason:'invalid-ledger'};
}

// Apply condition to newly extracted units only, never existing stock.
// Legacy recovered gear without a recorded condition receives a conservative
// fictional default rather than masquerading as factory-new equipment.
export const LEGACY_SALVAGE_CONDITION=60;
export function applySalvageConditions(counts,before,after,conditions=[],sourceRun){
 if(sourceRun!==undefined&&(!Number.isSafeInteger(sourceRun)||sourceRun<1))return {ok:false,reason:'invalid-source-run'};
 if(!before||!validateWeaponInstances(counts,after)||!Array.isArray(conditions)||conditions.length>MAX_WEAPON_INSTANCES)return {ok:false,reason:'invalid-ledger'};
 const newItems=after.items.filter(i=>i.serial>=before.nextSerial),queues=new Map();
 for(const entry of conditions){
  if(!entry||!safeCondition(entry.condition)||(Object.hasOwn(entry,'appearanceSeed')&&!validLootAppearanceSeed(entry.appearanceSeed))||(Object.hasOwn(entry,'salvageFinder')&&!validSalvageFinder(entry.salvageFinder))||(Object.hasOwn(entry,'markingVisibility')&&!validMarkingVisibility(entry.markingVisibility))||!newItems.some(i=>i.model===entry.model))return {ok:false,reason:'invalid-condition'};
  const queue=queues.get(entry.model)??[];queue.push(entry);queues.set(entry.model,queue);
 }
 const items=after.items.map(i=>{if(i.serial<before.nextSerial)return i;const source=queues.get(i.model)?.shift();return {...i,identified:false,condition:source?.condition??LEGACY_SALVAGE_CONDITION,...(sourceRun!==undefined?{salvageRun:sourceRun}:{}),...(source?.salvageFinder?{salvageFinder:{id:source.salvageFinder.id,name:source.salvageFinder.name}}:{}),...(source?.markingVisibility!==undefined?{markingVisibility:source.markingVisibility}:{}),...(validLootAppearanceSeed(source?.appearanceSeed)?{appearanceSeed:source.appearanceSeed}:{}),...salvageTraits(source,i)};});
 if([...queues.values()].some(q=>q.length))return {ok:false,reason:'invalid-condition'};
 return {ok:true,ledger:{...after,items}};
}

// Recovered iron rolls its quirks once, from its own look and wear.
function salvageTraits(source,item){
 const traits=rollSalvageTraits(validLootAppearanceSeed(source?.appearanceSeed)?source.appearanceSeed:item.serial,source?.condition??LEGACY_SALVAGE_CONDITION);
 return traits.length?{traits}:{};
}
// Older issued or previously owned units retain their known identity.
export const isWeaponIdentified=unit=>!!unit&&unit.identified!==false;
