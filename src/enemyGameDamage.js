import {weaponDefinition} from './loadout.js';
// Abstract RPG balance: preserve the baseline patrol's previous 20 HP hit.
// Only actual carried models influence damage, never the guard's array index.
// Legacy snapshots and unarmed/invalid fixtures retain the old behavior
// until hostile ammo and unarmed actions have their own migration contract.
export function enemyGameDamage(guard){
 const carried=guard?.inventory?.equipment;
 const item=Array.isArray(carried)?carried.find(e=>e?.group==='weapons'&&Number.isSafeInteger(e.quantity)&&e.quantity>0&&weaponDefinition(e.id)):null;
 const model=item&&weaponDefinition(item.id);
 return model?Math.max(1,Math.round(model.damage*2/3)):20;
}
