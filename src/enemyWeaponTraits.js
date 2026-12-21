import {bodyLootObjects} from './bodyLootSelection.js';
import {rollSalvageTraits,validWeaponTraits} from './weaponTraits.js';
import {validLootAppearanceSeed} from './lootAppearance.js';
// A guard's carried weapon has the same quirks it will have once recovered:
// rolled from that object's own appearance seed and condition, exactly as
// extraction does (applySalvageConditions). Stamped once on deployment.
export function rollEnemyWeaponTraits(index,guard,weaponId){
 const object=bodyLootObjects(index,guard).find(o=>o.group==='weapons'&&o.id===weaponId);
 if(!object||!validLootAppearanceSeed(object.appearanceSeed))return [];
 return rollSalvageTraits(object.appearanceSeed,object.condition);
}
export function stampEnemyWeaponTraits(state){
 if(!Array.isArray(state?.guards))return;
 state.guards.forEach((guard,index)=>{
  if(Object.hasOwn(guard,'weaponTraits')||guard.searched||Object.hasOwn(guard,'remainingLoot'))return;
  const weapon=guard.inventory?.equipment?.find(e=>e?.group==='weapons'&&e.quantity>0)?.id;
  const traits=weapon?rollEnemyWeaponTraits(index,guard,weapon):[];
  if(traits.length&&validWeaponTraits(traits))guard.weaponTraits=traits;
 });
}
