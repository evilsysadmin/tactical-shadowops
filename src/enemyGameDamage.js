import {weaponDefinition} from './loadout.js';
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
 const model=enemyWeaponModel(guard);
 return model?Math.max(1,Math.round(model.damage*2/3)):20;
}
// Effective range comes from the same carried model: a street revolver has
// to close in, a submachine gun reaches further. Unarmed or legacy guards
// keep the previous 5 tiles.
export const ENEMY_DEFAULT_RANGE=5;
export function enemyEffectiveRange(guard){
 const range=enemyWeaponModel(guard)?.range;
 return Number.isFinite(range)&&range>0?range:ENEMY_DEFAULT_RANGE;
}
