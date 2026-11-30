import {ARMORY} from './loadout.js';
import {weaponPurchasePlan,normalizeWeaponLicenses} from './armoryEconomy.js';

// Read-only view of the fictional squad inventory. Keep catalog order stable.
export function marketInventory(wallet,category,filter='all'){
 const owned=normalizeWeaponLicenses(wallet?.ownedWeapons);
 return ARMORY.filter(w=>w.category===category).filter(w=>{
  if(filter==='owned')return owned.includes(w.id);
  if(filter==='affordable')return weaponPurchasePlan(wallet,w.id).ok;
  return true;
 });
}
