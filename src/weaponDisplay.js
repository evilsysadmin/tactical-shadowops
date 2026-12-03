import {unanalysedWeaponLabel} from './equipmentMarkings.js';
import {isUnidentifiedSlot} from './accessoryLoadout.js';
// Player-facing summary only; no mutation or changes to simulation values.
export function weaponDisplaySummary(slot,weapon,rangeBonus=0){
 if(isUnidentifiedSlot(slot))return {name:unanalysedWeaponLabel(slot.weapon,slot.markingVisibility),damage:'???',range:'???',capacity:'???'};
 return {name:weapon.name,damage:String(weapon.damage),range:(weapon.range+rangeBonus)+' u',capacity:weapon.capacity};
}
export function attackDisplayOutcome(plan,unknown){
 return unknown?'Daño desconocido':plan.damage+' daño'+(plan.ok&&plan.neutralizes?' · Neutralización':'');
}
