import {unanalysedWeaponLabel} from './equipmentMarkings.js';
import {weaponDefinition} from './loadout.js';
import {accessoryFits,fittedDefinition,fittedParts,effectiveAccessoryStats} from './accessoryCatalog.js';

// Fictional gameplay state; one optional part in each place of an occupied slot.
// No changes to ammunition totals or the other slot when changing accessories.
export function accessorySlotStats(slot){
 const weapon=weaponDefinition(slot?.weapon);
 return weapon?effectiveAccessoryStats(weapon,slot.accessory):null;
}
export function accessoryAssignmentPlan(loadout,key,id,owned,{allowed=true}={}){
 const slot=['primary','secondary'].includes(key)?loadout?.slots?.[key]:null;
 const weapon=weaponDefinition(slot?.weapon);
 const next=id===null?null:fittedDefinition(id);
 const reason=!allowed?'sealed':!weapon?'empty-slot':id!==null&&!next?'unknown':next&&!fittedParts(id).every(part=>owned?.includes(part))?'not-owned':id!==null&&!accessoryFits(weapon,id)?'unfit':(slot.accessory??null)===id?'unchanged':null;
 if(reason!==null)return {ok:false,reason};
 if(!Number.isSafeInteger(slot.magazine)||slot.magazine<0||!Number.isSafeInteger(slot.reserve)||slot.reserve<0||!Number.isSafeInteger(slot.magazine+slot.reserve))return {ok:false,reason:'invalid-ammo'};
 const stats=effectiveAccessoryStats(weapon,id);
 const total=slot.magazine+slot.reserve;
 const magazine=Math.min(stats.capacity,total);
 return {ok:true,reason:null,stats,slot:{...slot,accessory:id,magazine,reserve:total-magazine}};
}
export function configureAccessory(loadout,key,id,owned,options){
 const plan=accessoryAssignmentPlan(loadout,key,id,owned,options);
 if(plan.ok)loadout.slots[key]=plan.slot;
 return plan;
}

// Shared display projection, keeping base catalog names and effective stats distinct.
// Presentation only: a field-recovered weapon has not visited Joaquim yet.
export function isUnidentifiedSlot(slot){return !!weaponDefinition(slot?.weapon)&&(!!slot.lootWeapon||slot.identified===false);}
export function equipmentSlotLabel(slot,fallback='Sin arma asignada'){
 if(isUnidentifiedSlot(slot))return unanalysedWeaponLabel(slot.weapon,slot.markingVisibility);
 const stats=accessorySlotStats(slot);if(!stats)return fallback;
 const accessory=fittedDefinition(slot.accessory);
 return stats.name+(accessory?' · '+accessory.name:'');
}
