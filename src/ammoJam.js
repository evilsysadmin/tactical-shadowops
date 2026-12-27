import {ammoQuality,QUALITY_ORDER} from './ammunitionCatalog.js';
import {gameShotRoll} from './aimedShot.js';
// Every round a warehouse-loaded weapon carries has a quality. The magazine
// is ordered (slot.magazineRounds, index 0 fires next); the reserve is a
// count per quality (slot.reserveRounds). Magazine and reserve counts stay
// authoritative: rounds without a record (picked up in the field) are junk.
// Weapons without a record (older saves, campaign carry-over, guns taken in
// the field) never jam.
export const BEST_FIRST=QUALITY_ORDER;
// The round about to be fired, without firing it: previews use its effect.
export const topRoundQuality=slot=>tracksRounds(slot)&&safe(slot.magazine)>0?(slot.magazineRounds.find(known)??'surplus'):null;
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const known=q=>BEST_FIRST.includes(q);
export const tracksRounds=slot=>Array.isArray(slot?.magazineRounds);
// Bring the record in line with the counts: drop rounds that are gone,
// worst first in the reserve and from the bottom of the magazine; unknown
// extra rounds are junk.
export function reconcileSlotRounds(slot){
 if(!tracksRounds(slot))return slot;
 const magazine=slot.magazineRounds.filter(known).slice(0,safe(slot.magazine));
 while(magazine.length<safe(slot.magazine))magazine.push('surplus');
 const reserve={};let total=0;
 for(const q of BEST_FIRST){const n=Math.min(safe(slot.reserveRounds?.[q]),Math.max(0,safe(slot.reserve)-total));if(n){reserve[q]=n;total+=n;}}
 if(safe(slot.reserve)>total)reserve.surplus=(reserve.surplus??0)+safe(slot.reserve)-total;
 slot.magazineRounds=magazine;slot.reserveRounds=reserve;
 return slot;
}
// The quality of the round about to be fired, removed from the record.
// Rounds taken from a body join the reserve with the quality they had; unknown is junk.
// Call before raising the reserve count.
export function addLootedRounds(slot,quality,n){
 if(!tracksRounds(slot)||!Number.isSafeInteger(n)||n<=0)return;
 reconcileSlotRounds(slot);
 const q=known(quality)?quality:'surplus';
 slot.reserveRounds={...slot.reserveRounds,[q]:(slot.reserveRounds?.[q]??0)+n};
}
export function consumeRoundQuality(slot){
 if(!tracksRounds(slot)||safe(slot.magazine)===0)return null;
 reconcileSlotRounds(slot);
 return slot.magazineRounds.shift()??null;
}
// A reload puts rounds from the reserve below those left in the magazine,
// best first, so the good rounds come up before the junk.
export function reloadSlotRounds(slot,rounds){
 if(!tracksRounds(slot))return;
 reconcileSlotRounds(slot);
 let left=safe(rounds);
 for(const q of BEST_FIRST){
  const take=Math.min(left,safe(slot.reserveRounds[q]));
  for(let i=0;i<take;i++)slot.magazineRounds.push(q);
  if(take){slot.reserveRounds[q]-=take;if(!slot.reserveRounds[q])delete slot.reserveRounds[q];left-=take;}
 }
 for(;left>0;left--)slot.magazineRounds.push('surplus');
}
// Rounds a slot carries by quality; rounds without a record are junk.
export function slotRoundsByQuality(slot){
 const out={};const add=(q,n)=>{if(n>0)out[q]=(out[q]??0)+n;};
 if(!tracksRounds(slot)){add('surplus',safe(slot?.magazine)+safe(slot?.reserve));return out;}
 const copy=reconcileSlotRounds({magazine:slot.magazine,reserve:slot.reserve,magazineRounds:[...slot.magazineRounds],reserveRounds:{...slot.reserveRounds}});
 for(const q of copy.magazineRounds)add(q,1);
 for(const [q,n] of Object.entries(copy.reserveRounds))add(q,n);
 return out;
}
// Deterministic per mission seed and round ordinal; a roll is 0..100.
// A neglected gun adds its own chance, whatever it is loaded with.
export function jamOccurs(quality,seed,ordinal,extra=0){
 const chance=(ammoQuality(quality)?.incidentChance??0)*100+extra;
 return chance>0&&gameShotRoll(seed>>>0,ordinal,3)<chance;
}
