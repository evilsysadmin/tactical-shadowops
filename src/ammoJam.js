import {ammoQuality} from './ammunitionCatalog.js';
import {gameShotRoll} from './aimedShot.js';
// Bad rounds jam. A weapon loaded from the warehouse knows the quality mix
// of its rounds (slot.ammoMix); operatives burn the worst first. Rounds
// picked up in the field are unknown junk. Weapons without a mix (older
// saves, campaign carry-over, guards' guns taken in the field before this
// change) never jam.
const WORST_FIRST=['surplus','standard','premium'];
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function slotAmmoMix(allocations){
 const mix={};
 for(const q of WORST_FIRST)if(safe(allocations?.[q])>0)mix[q]=allocations[q];
 return mix;
}
// The quality of the next round fired from this slot. Updates the mix.
export function consumeRoundQuality(slot){
 const mix=slot?.ammoMix;
 if(!mix||typeof mix!=='object'||Array.isArray(mix))return null;
 const total=safe(slot.magazine)+safe(slot.reserve);
 if(total===0)return null;
 // Rounds lost elsewhere leave the mix: drop the worst first.
 let known=WORST_FIRST.reduce((n,q)=>n+safe(mix[q]),0);
 for(const q of WORST_FIRST){const drop=Math.min(safe(mix[q]),Math.max(0,known-total));if(drop){mix[q]=safe(mix[q])-drop;known-=drop;}}
 if(total>known)return 'surplus';
 const q=WORST_FIRST.find(id=>safe(mix[id])>0);
 mix[q]--;
 return q;
}
// Deterministic per mission seed and round ordinal; a roll is 0..100.
export function jamOccurs(quality,seed,ordinal){
 const q=ammoQuality(quality);
 return !!q&&gameShotRoll(seed>>>0,ordinal,3)<q.incidentChance*100;
}
