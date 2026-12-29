// Cosmetic seed namespace for recovered objects, separate from ordinary
// serials. The issued run and original source UID never depend on ownership.
const OFFSET=2**32;
export const validLootAppearanceSeed=n=>Number.isSafeInteger(n)&&n>=OFFSET&&n<2*OFFSET;
export function lootAppearanceSeed(run,uid){
 if(!Number.isSafeInteger(run)||run<1||typeof uid!=='string'||!/^body:\d+:\d+$/.test(uid))return null;
 let h=2166136261;
 for(const c of 'loot-appearance-v1:'+run+':'+uid)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 return OFFSET+h;
}
export function stampLootAppearance(state,run){
 if(!Number.isSafeInteger(run)||run<1||!Array.isArray(state?.guards))return;
 for(const guard of [...state.guards,...(state.civilians??[]).map(c=>c.pocket).filter(Boolean)]){
  if(!guard.searched&&!Object.hasOwn(guard,'remainingLoot')&&!Object.hasOwn(guard,'appearanceScope'))guard.appearanceScope=run;
 }
}
export const ownedAppearanceSeed=unit=>validLootAppearanceSeed(unit?.appearanceSeed)?unit.appearanceSeed:unit?.serial;
