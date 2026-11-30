import {ARMORY,weaponDefinition,STANDARD_WEAPON,SECONDARY_WEAPON} from './loadout.js';
// Fictional in-game prices. A purchase unlocks a weapon model for the squad,
// not a physical copy, and never modifies a deployed operative's ammunition.
export const WEAPON_PRICES=Object.freeze({
 service:0,sidearm:0,glock17:200,p226:350,usp:450,mp5:650,uzi:500,p90:850,mp7:750
});
const starter=Object.freeze([STANDARD_WEAPON.id,SECONDARY_WEAPON.id]);
export function weaponPrice(id){
 return weaponDefinition(id)&&Object.hasOwn(WEAPON_PRICES,id)?WEAPON_PRICES[id]:null;
}
export function normalizeWeaponLicenses(owned,legacyChoices={}){
 const ids=new Set(starter);
 if(Array.isArray(owned)){for(const id of owned)if(weaponPrice(id)!==null)ids.add(id);}
 else if(legacyChoices&&typeof legacyChoices==='object'){
  // One-time migration: only models actually assigned in a legacy loadout.
  for(const name of ['Vega','Echo'])for(const slot of ['primary','secondary']){
   const id=legacyChoices[name]?.[slot];if(weaponPrice(id)!==null)ids.add(id);
  }
 }
 return ARMORY.filter(w=>ids.has(w.id)).map(w=>w.id);
}
export function weaponPurchasePlan(wallet,id){
 const price=weaponPrice(id),owned=normalizeWeaponLicenses(wallet?.ownedWeapons);
 const balance=Number.isSafeInteger(wallet?.balance)&&wallet.balance>=0?wallet.balance:null;
 const reason=price===null?'unknown':owned.includes(id)?'owned':balance===null?'invalid-balance':balance<price?'funds':null;
 return {ok:reason===null,reason,price,owned,balance};
}
export function purchaseWeapon(wallet,id){
 const plan=weaponPurchasePlan(wallet,id);
 if(!plan.ok)return {accepted:false,reason:plan.reason,record:wallet};
 return {accepted:true,reason:null,price:plan.price,record:{...wallet,balance:plan.balance-plan.price,ownedWeapons:normalizeWeaponLicenses([...plan.owned,id])}};
}
