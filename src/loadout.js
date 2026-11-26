// Game-only loadout state. Each operative owns independent ammunition.
// Recognizable model names; ALL numerical values and capabilities below are
// fictional game balancing, not real-world specifications.
const pistol=(id,name,capacity,initialReserve,damage,range,modes=['single'])=>Object.freeze({id,name,category:'pistols',capacity,initialReserve,damage,range,modes:Object.freeze(modes)});
export const STANDARD_WEAPON=pistol('service','Glock 18',12,36,50,5,['single','burst','auto']);
export const SECONDARY_WEAPON=pistol('sidearm','Beretta 92',8,16,30,3.5);
export const ARMORY=Object.freeze([STANDARD_WEAPON,SECONDARY_WEAPON,
 pistol('glock17','Glock 17',10,30,42,4.5),
 pistol('p226','SIG Sauer P226',8,24,48,4.5),
 pistol('usp','HK USP',7,21,55,4)]);
const definitions=Object.freeze(Object.fromEntries(ARMORY.map(w=>[w.id,w])));
export function configureWeapon(loadout,key,id){
 const weapon=weaponDefinition(id);if(!['primary','secondary'].includes(key)||!weapon||loadout.slots[key].weapon===id)return false;
 loadout.slots[key]=slot(weapon);return true;
}
const slot=weapon=>({weapon:weapon.id,magazine:weapon.capacity,reserve:weapon.initialReserve});
export function weaponDefinition(id){return definitions[id]||null;}
export function activeWeapon(loadout){return weaponDefinition(loadout.weapon);}
// Fictional turn-mode balance. These are game abstractions, not firearm specifications.
export const FIRE_MODES=Object.freeze({
 single:Object.freeze({id:'single',label:'Individual',rounds:1,ap:2,damageScale:1}),
 burst:Object.freeze({id:'burst',label:'Ráfaga',rounds:3,ap:3,damageScale:.44}),
 auto:Object.freeze({id:'auto',label:'Automático',rounds:5,ap:4,damageScale:.30})
});
export function fireMode(loadout,id='single'){return activeWeapon(loadout).modes.includes(id)?FIRE_MODES[id]:null;}
export function makeLoadout(){
 return {medkits:1,activeSlot:'primary',slots:{primary:slot(STANDARD_WEAPON),secondary:slot(SECONDARY_WEAPON)},
  get weapon(){return this.slots[this.activeSlot].weapon;},
  get magazine(){return this.slots[this.activeSlot].magazine;},
  set magazine(value){this.slots[this.activeSlot].magazine=value;},
  get reserve(){return this.slots[this.activeSlot].reserve;},
  set reserve(value){this.slots[this.activeSlot].reserve=value;}
 };
}
export function switchWeapon(loadout,next){if(!['primary','secondary'].includes(next)||next===loadout.activeSlot)return false;loadout.activeSlot=next;return true;}
export function reloadPlan(loadout){
 const missing=activeWeapon(loadout).capacity-loadout.magazine;
 const rounds=Math.max(0,Math.min(missing,loadout.reserve));
 return {ok:rounds>0,rounds,reason:missing<=0?'full':loadout.reserve<=0?'reserve':null};
}
export function reloadMagazine(loadout){const plan=reloadPlan(loadout);if(!plan.ok)return false;loadout.magazine+=plan.rounds;loadout.reserve-=plan.rounds;return true;}
export function spendRound(loadout){if(loadout.magazine<=0)return false;loadout.magazine--;return true;}
