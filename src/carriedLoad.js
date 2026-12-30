import {weaponDefinition} from './loadout.js';
import {accessoryDefinition,fittedParts} from './accessoryCatalog.js';
// Fictional inventory points, not physical equipment weights.
// Equipment, medkits and jammer charges consume the same global capacity.
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const strength=n=>Number.isFinite(n)?Math.max(0,Math.min(100,Math.floor(n))):50;
export function carryCapacity(value){return 20+Math.floor(strength(value)/5);}
export function itemLoad(group,id){
 if(group==='weapons')return weaponDefinition(id)?4:0;
 if(group==='accessories')return accessoryDefinition(id)?1:0;
 return 0;
}
export function carriedLoad(agent,loot=[]){
 let deployed=0,recovered=0;
 for(const slot of Object.values(agent?.loadout?.slots??{})){
  // A field swap retains the original item. Count it here, and the recovered
  // item in its provenance ledger, not again in the active slot.
  const original=slot.lootWeapon?.original??slot;
  deployed+=itemLoad('weapons',original.weapon);
  for(const part of fittedParts(original.accessory))if(part!==original.lootAccessory?.id)deployed+=itemLoad('accessories',part);
 }
 deployed+=count(agent?.loadout?.medkits)+(agent?.jammers===1?1:0);
 for(const entry of loot)recovered+=itemLoad(entry.group,entry.id)*count(entry.quantity);
 const value=strength(agent?.strength),capacity=carryCapacity(value),total=deployed+recovered;
 return {strength:value,deployed,recovered,total,capacity,overloaded:total>capacity};
}

export function pickupLoad(agent,carried,incoming,medkit=false,jammer=false){
 const current=carriedLoad(agent,carried),added=incoming.reduce((n,e)=>n+itemLoad(e.group,e.id)*count(e.quantity),0)+(medkit?1:0)+(jammer?1:0);
 return {ok:added===0||current.total+added<=current.capacity,current:current.total,added,capacity:current.capacity};
}
