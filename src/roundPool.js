import {BEST_FIRST,reconcileSlotRounds,slotRoundsByQuality,tracksRounds} from './ammoJam.js';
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
