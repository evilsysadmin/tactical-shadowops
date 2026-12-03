import {isUnidentifiedSlot} from './accessoryLoadout.js';
// Player-facing summary only; no mutation or changes to simulation values.
export function weaponDisplaySummary(slot,weapon,rangeBonus=0){
 if(isUnidentifiedSlot(slot))return {name:'Arma sin identificar',damage:'???',range:'???',capacity:'???'};
 return {name:weapon.name,damage:String(weapon.damage),range:(weapon.range+rangeBonus)+' u',capacity:weapon.capacity};
}
export function attackDisplayOutcome(plan,unknown){
 return unknown?'Daño desconocido':plan.damage+' daño'+(plan.ok&&plan.neutralizes?' · Neutralización':'');
}
