import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {weaponReferenceValue} from './armoryEconomy.js';
import {usedPriceShare} from './vendorStock.js';
import {validWeaponTraits} from './weaponTraits.js';
// What the crew sold is put on the buyer's counter, as it was left and dearer.
// It stays for a few operations; then somebody else takes it.
export const RESALE_RUNS=3,RESALE_MAX=12;
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const settledOf=wallet=>whole(wallet?.settled,0,Number.MAX_SAFE_INTEGER)?wallet.settled:0;
export function normalizeResale(raw,settled,sellers){
 const items=[],ids=new Set();
 for(const i of Array.isArray(raw?.items)?raw.items:[]){
  if(items.length===RESALE_MAX||!sellers.includes(i?.seller)||!whole(i.id,1,1e9)||ids.has(i.id)||!weaponDefinition(i.model)||i.model===STARTER_WEAPON.id||!whole(i.condition,0,100)||!whole(i.price,1,1e7)||!whole(i.run,0,settled)||settled-i.run>=RESALE_RUNS)continue;
  ids.add(i.id);items.push({id:i.id,seller:i.seller,model:i.model,condition:i.condition,price:i.price,run:i.run,...(validWeaponTraits(i.traits)&&i.traits.length?{traits:[...i.traits]}:{}),...(i.identified===false?{identified:false}:{})});
 }
 return items.length?{next:Math.max(whole(raw.next,1,1e9)?raw.next:1,...items.map(i=>i.id+1)),items}:null;
}
export const resaleItems=(wallet,seller)=>(wallet?.resale?.items??[]).filter(i=>i.seller===seller);
// Always above what was paid and above the usual price for that state.
export const resalePrice=(model,condition,refund)=>Math.max(Math.ceil(refund*1.5),Math.ceil(weaponReferenceValue(model)*usedPriceShare(condition)*1.2));
export function putOnResale(wallet,seller,unit,refund){
 if(!unit||unit.edition||unit.model===STARTER_WEAPON.id||weaponReferenceValue(unit.model)===null)return wallet;
 const shelf=wallet.resale??{next:1,items:[]},entry={id:shelf.next,seller,model:unit.model,condition:unit.condition,price:resalePrice(unit.model,unit.condition,refund),run:settledOf(wallet),...(unit.traits?.length?{traits:[...unit.traits]}:{}),...(unit.identified===false?{identified:false}:{})};
 return {...wallet,resale:{next:shelf.next+1,items:[...shelf.items,entry].slice(-RESALE_MAX)}};
}
export const takeFromResale=(wallet,id)=>({...wallet,resale:{...wallet.resale,items:wallet.resale.items.filter(i=>i.id!==id)}});
// The unit comes back exactly as it was sold.
export const restoreResaleUnit=(unit,entry)=>({...unit,condition:entry.condition,...(entry.traits?{traits:[...entry.traits]}:{}),...(entry.identified===false?{identified:false}:{})});
