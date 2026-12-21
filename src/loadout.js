import {applyWeaponTraits} from './weaponTraits.js';
import {accessoryDefinition,effectiveAccessoryStats} from './accessoryCatalog.js';
// Game-only loadout state. Each operative owns independent ammunition.
// Recognizable model names; ALL numerical values and capabilities below are
// fictional game balancing, not real-world specifications.
const profile=(category,id,name,capacity,initialReserve,damage,range,modes)=>Object.freeze({id,name,category,capacity,initialReserve,damage,range,modes:Object.freeze(modes)});
const pistol=(id,name,capacity,initialReserve,damage,range,modes=['single'])=>profile('pistols',id,name,capacity,initialReserve,damage,range,modes);
const smg=(id,name,capacity,initialReserve,damage,range,modes=['single','burst','auto'])=>profile('smgs',id,name,capacity,initialReserve,damage,range,modes);
export const WEAPON_CATEGORIES=Object.freeze([{id:'pistols',label:'Pistolas'},{id:'smgs',label:'Subfusiles'}].map(Object.freeze));
export function fitsWeaponSlot(weapon,key){return !!weapon&&(['primary','secondary'].includes(key))&&(key==='primary'||weapon.category==='pistols');}
export const STANDARD_WEAPON=pistol('service','Glock 18',12,36,50,5,['single','burst','auto']);
export const SECONDARY_WEAPON=pistol('sidearm','Beretta 92',8,16,30,3.5);
// Fictional entry-tier model; the legacy engine baseline retains its stable service ID.
// New squads receive two fictional magazine-equivalents: loaded + one reserve.
export const STARTER_WEAPON=pistol('kyonshang','Kyonshang 2000',7,7,26,3);
export const ARMORY=Object.freeze([STANDARD_WEAPON,SECONDARY_WEAPON,STARTER_WEAPON,
 pistol('glock17','Glock 17',10,30,42,4.5),
 pistol('p226','SIG Sauer P226',8,24,48,4.5),
 pistol('usp','HK USP',7,21,55,4),
 smg('mp5','HK MP5',18,36,45,6),
 smg('uzi','Uzi',20,40,39,4.5),
 smg('p90','FN P90',24,48,35,5.5),
 smg('mp7','HK MP7',16,32,43,5),
 // Fictional enemy-exclusive model; no vendor price or real-world counterpart.
 smg('veil-4','Veil-4',16,24,45,5),
 // "Hierro": fictional street-tier models carried by underworld rivals.
 // No vendor price, no markings and no real-world counterpart.
 pistol('cobre-9','Cobre 9',6,6,24,2.5),
 pistol('torque-38','Torque .38',5,10,32,3),
 smg('rata-9','Rata-9',14,14,28,3.5,['single','auto'])]);
export const STREET_WEAPON_IDS=Object.freeze(['cobre-9','torque-38','rata-9']);
export const isStreetWeapon=id=>STREET_WEAPON_IDS.includes(id);
const definitions=Object.freeze(Object.fromEntries(ARMORY.map(w=>[w.id,w])));
export function armoryAssignmentReason(loadout,key,id){
 const weapon=weaponDefinition(id);
 if(!fitsWeaponSlot(weapon,key))return 'slot';
 if(loadout.slots[key].weapon===id)return 'equipped';
 if(key==='secondary'&&weaponDefinition(loadout.slots.primary.weapon)?.category==='pistols')return 'one-pistol';
 return null;
}
export function configureWeapon(loadout,key,id){
 if(armoryAssignmentReason(loadout,key,id)!==null)return false;
 const weapon=weaponDefinition(id),previous=loadout.slots.primary;
 if(key==='primary'){
  // One handgun per operative. A newly assigned long weapon keeps the previous handgun.
  if(weapon.category==='pistols'){loadout.slots.secondary=emptySlot();loadout.activeSlot='primary';}
  else if(weaponDefinition(previous.weapon)?.category==='pistols')loadout.slots.secondary=previous;
 }
 loadout.slots[key]=slot(weapon);return true;
}
const slot=weapon=>({weapon:weapon.id,magazine:weapon.capacity,reserve:weapon.initialReserve});
const emptySlot=()=>({weapon:null,magazine:0,reserve:0});
export function weaponDefinition(id){return typeof id==='string'&&Object.hasOwn(definitions,id)?definitions[id]:null;}
export function activeWeapon(loadout){const weapon=weaponDefinition(loadout.weapon),slot=loadout.slots?.[loadout.activeSlot],id=slot?.accessory;const base=weapon&&accessoryDefinition(id)?effectiveAccessoryStats(weapon,id):weapon;if(!slot||slot.weapon!==loadout.weapon)return base;return applyWeaponTraits(base,slot.lootWeapon?slot.lootWeapon.traits:slot.traits);}
// Fictional turn-mode balance. These are game abstractions, not firearm specifications.
export const FIRE_MODES=Object.freeze({
 single:Object.freeze({id:'single',label:'Individual',rounds:1,ap:2,damageScale:1}),
 burst:Object.freeze({id:'burst',label:'Ráfaga',rounds:3,ap:3,damageScale:.44}),
 auto:Object.freeze({id:'auto',label:'Automático',rounds:5,ap:4,damageScale:.30})
});
export function fireMode(loadout,id='single'){return activeWeapon(loadout).modes.includes(id)?FIRE_MODES[id]:null;}
export function makeLoadout(){
 return {medkits:1,activeSlot:'primary',slots:{primary:slot(STANDARD_WEAPON),secondary:emptySlot()},
  get weapon(){return this.slots[this.activeSlot].weapon;},
  get magazine(){return this.slots[this.activeSlot].magazine;},
  set magazine(value){this.slots[this.activeSlot].magazine=value;},
  get reserve(){return this.slots[this.activeSlot].reserve;},
  set reserve(value){this.slots[this.activeSlot].reserve=value;}
 };
}
export function switchWeapon(loadout,next){if(!['primary','secondary'].includes(next)||next===loadout.activeSlot||!weaponDefinition(loadout.slots[next].weapon))return false;loadout.activeSlot=next;return true;}
export function reloadPlan(loadout){
 const missing=activeWeapon(loadout).capacity-loadout.magazine;
 const rounds=Math.max(0,Math.min(missing,loadout.reserve));
 return {ok:rounds>0,rounds,reason:missing<=0?'full':loadout.reserve<=0?'reserve':null};
}
export function reloadMagazine(loadout){const plan=reloadPlan(loadout);if(!plan.ok)return false;loadout.magazine+=plan.rounds;loadout.reserve-=plan.rounds;return true;}
export function spendRound(loadout){if(loadout.magazine<=0)return false;loadout.magazine--;return true;}
