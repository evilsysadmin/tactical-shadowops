import {weaponDefinition} from './loadout.js';
import {addLootedRounds,BEST_FIRST,reconcileSlotRounds,slotRoundsByQuality,tracksRounds} from './ammoJam.js';
// Rounds set aside during a field weapon swap keep their quality beside the
// plain count pool ({caliber:n}), as {caliber:{quality:n}}. Rounds the record
// does not cover are junk, as they were before qualities existed.
const safe=n=>Number.isSafeInteger(n)&&n>0?n:0;
export function qualityPool(value){
 const pool={};
 if(!value||typeof value!=='object'||Array.isArray(value))return pool;
 for(const [caliber,grades] of Object.entries(value)){
  if(!grades||typeof grades!=='object'||Array.isArray(grades))continue;
  const kept={};for(const q of BEST_FIRST)if(safe(grades[q]))kept[q]=grades[q];
  if(Object.keys(kept).length)pool[caliber]=kept;
 }
 return pool;
}
// The quality of the rounds a slot gives up: its reserve, and its magazine too when asked.
export function slotGivenRounds(slot,{magazine=false}={}){
 if(!tracksRounds(slot))return {surplus:safe(slot?.reserve)+(magazine?safe(slot?.magazine):0)};
 if(magazine)return slotRoundsByQuality(slot);
 const reserve=reconcileSlotRounds({...slot,magazineRounds:[...slot.magazineRounds],reserveRounds:{...slot.reserveRounds}}).reserveRounds;
 return {...reserve};
}
export function depositQualities(pool,caliber,grades){
 if(!caliber)return;
 const into=pool[caliber]??{};
 for(const q of BEST_FIRST)if(safe(grades?.[q]))into[q]=(into[q]??0)+grades[q];
 if(Object.keys(into).length)pool[caliber]=into;
}
// Take n rounds of a caliber, best first; what the record lacks is junk.
export function takeQualities(pool,caliber,n){
 const out={},have=pool[caliber]??{};let left=safe(n);
 for(const q of BEST_FIRST){const k=Math.min(left,safe(have[q]));if(k){out[q]=k;left-=k;}}
 if(left)out.surplus=(out.surplus??0)+left;
 delete pool[caliber];
 return out;
}
export function mergeGrades(...all){
 const out={};
 for(const g of all)for(const q of BEST_FIRST)if(safe(g?.[q]))out[q]=(out[q]??0)+g[q];
 return out;
}
// Rounds off a body: to the weapon that fires them, in hand first; any other
// calibre is set aside with the active weapon until something can use it.
export function storeLootedRounds(loadout,caliber,quality,n){
 if(!safe(n)||!loadout?.slots)return;
 const active=loadout.slots[loadout.activeSlot],fits=slot=>slot&&(!caliber||weaponDefinition(slot.weapon)?.caliber===caliber);
 const slot=fits(active)?active:Object.values(loadout.slots).find(fits);
 if(slot){addLootedRounds(slot,quality,n);slot.reserve+=n;return;}
 const home=active.lootWeapon??active,[count,grades]=active.lootWeapon?['ammoByCaliber','roundQualities']:['caliberReserves','caliberReserveQualities'];
 home[count]={...home[count],[caliber]:safe(home[count]?.[caliber])+n};
 const pool=qualityPool(home[grades]);depositQualities(pool,caliber,{[BEST_FIRST.includes(quality)?quality:'surplus']:n});home[grades]=pool;
}
// What is set aside, in either slot: [{caliber,rounds}].
export function setAsideRounds(loadout){
 const totals={};
 for(const slot of Object.values(loadout?.slots??{}))for(const [caliber,n] of Object.entries(slot?.lootWeapon?.ammoByCaliber??slot?.caliberReserves??{}))if(safe(n))totals[caliber]=(totals[caliber]??0)+n;
 return Object.entries(totals).map(([caliber,rounds])=>({caliber,rounds}));
}
