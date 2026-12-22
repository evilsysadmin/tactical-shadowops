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

// The reason must be legible at the cursor, not only in the long footer.
export function attackBlockLabel(reason){
 return ({range:'Fuera de alcance',blocked:'Visión bloqueada',budget:'AP insuficientes',jammed:'Encasquillada · Recarga',ammo:'Cargador vacío · Recarga',reserved:'Bala reservada · Overwatch'})[reason]??'Ataque no disponible';
}
export function attackMarkerLabel(plan,unknown=false){
 return plan.ok?plan.ap+' AP · '+(unknown?'???':plan.damage)+(plan.cover==='partial'?' C':''):attackBlockLabel(plan.reason);
}
