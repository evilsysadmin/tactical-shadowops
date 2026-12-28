import {unanalysedWeaponLabel} from './equipmentMarkings.js';
import {isUnidentifiedSlot} from './accessoryLoadout.js';
// Player-facing summary only; no mutation or changes to simulation values.
export function weaponDisplaySummary(slot,weapon,rangeBonus=0){
 if(isUnidentifiedSlot(slot))return {name:unanalysedWeaponLabel(slot.weapon,slot.markingVisibility),damage:'???',range:'???',capacity:'???'};
 return {name:weapon.name,damage:String(weapon.damage),range:(weapon.range+rangeBonus)+' cas.',capacity:weapon.capacity};
}
// A volley drifts: show the first and last round's chance when they differ.
export function attackChanceLabel(plan){
 const last=plan.lastHitChance??plan.hitChance;
 return (last===plan.hitChance?plan.hitChance:plan.hitChance+'–'+last)+'% acierto';
}
// The two figures that decide a shot, for the order card.
export function attackFigures(plan,unknown){
 const last=plan.lastHitChance??plan.hitChance;
 return unknown?{chance:'?',damage:'?',note:'Arma sin identificar'}:{chance:(last===plan.hitChance?plan.hitChance:plan.hitChance+'–'+last)+' %',damage:String(plan.damage),note:plan.rounds+(plan.rounds===1?' bala':' balas')+(plan.criticalRound?' · crítico '+plan.criticalRound:'')+(plan.kick?' · retroceso −'+plan.kick+' %':'')};
}
export function attackDisplayOutcome(plan,unknown){
 return unknown?'Daño desconocido':'Hasta '+plan.damage+' daño si acierta';
}

// The reason must be legible at the cursor, not only in the long footer.
export function attackBlockLabel(reason){
 return ({range:'Fuera de alcance',blocked:'Visión bloqueada',budget:'AP insuficientes',jammed:'Encasquillada · Recarga',ammo:'Cargador vacío · Recarga',reserved:'Bala reservada · Overwatch'})[reason]??'Ataque no disponible';
}
export function attackMarkerLabel(plan,unknown=false){
 return plan.ok?plan.ap+' AP · '+(unknown?'???':plan.hitChance+'%')+(plan.cover==='partial'?' C':'')+(plan.knockdown&&!unknown?' · TUMBA':''):attackBlockLabel(plan.reason);
}
