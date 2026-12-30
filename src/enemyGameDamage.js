import {traitEffects} from './weaponTraits.js';
import {weaponDefinition} from './loadout.js';
import {steelOf,steelReach} from './rivalSteel.js';
// Abstract RPG balance: preserve the baseline patrol's previous 20 HP hit.
// Only actual carried models influence damage, never the guard's array index.
// Legacy snapshots and unarmed/invalid fixtures retain the old behavior
// until hostile ammo and unarmed actions have their own migration contract.
// The catalogue model of the weapon a guard actually carries, if any.
export function enemyWeaponModel(guard){
 const carried=guard?.inventory?.equipment;
 const item=Array.isArray(carried)?carried.find(e=>e?.group==='weapons'&&Number.isSafeInteger(e.quantity)&&e.quantity>0&&weaponDefinition(e.id)):null;
 return item?weaponDefinition(item.id):null;
}
export function enemyGameDamage(guard){
 const steel=steelOf(guard);if(steel)return Math.round((steel.low+steel.high)/2);
 const model=enemyWeaponModel(guard);
 // The weapon's own quirks (gatillo duro, muelle cambiado) shift it by ±1.
 return model?Math.max(1,Math.round(model.damage*2/3)+traitEffects(guard.weaponTraits??[]).damage):20;
}
// Effective range comes from the same carried model: a street revolver has
// to close in, a submachine gun reaches further. Unarmed or legacy guards
// keep the previous 5 tiles.
export const ENEMY_DEFAULT_RANGE=5;
// That figure is the best distance, not a wall: in turns people keep shooting
// further out, worse and weaker with every tile (see shotModel.js).
export const LONG_SHOT=4;
export function enemyEffectiveRange(guard){
 if(steelOf(guard))return steelReach(guard);
 const range=enemyWeaponModel(guard)?.range;
 return Number.isFinite(range)&&range>0?Math.max(.5,range+traitEffects(guard.weaponTraits??[]).range):ENEMY_DEFAULT_RANGE;
}
