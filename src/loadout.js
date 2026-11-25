// Game-only loadout state. Each operative owns independent ammunition.
export const STANDARD_WEAPON=Object.freeze({id:'service',name:'Arma de servicio',capacity:12,initialReserve:36,damage:50,range:5});
export const SECONDARY_WEAPON=Object.freeze({id:'sidearm',name:'Arma secundaria',capacity:8,initialReserve:16,damage:30,range:3.5});
const definitions=Object.freeze({service:STANDARD_WEAPON,sidearm:SECONDARY_WEAPON});
const slot=weapon=>({weapon:weapon.id,magazine:weapon.capacity,reserve:weapon.initialReserve});
export function weaponDefinition(id){return definitions[id]||null;}
export function activeWeapon(loadout){return weaponDefinition(loadout.weapon);}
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
