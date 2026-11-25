// Game-only loadout state. Each operative owns independent ammunition.
export const STANDARD_WEAPON=Object.freeze({id:'service',name:'Arma de servicio',capacity:12,initialReserve:36});
export function makeLoadout(){return {weapon:STANDARD_WEAPON.id,magazine:STANDARD_WEAPON.capacity,reserve:STANDARD_WEAPON.initialReserve};}
export function reloadPlan(loadout){
 const missing=STANDARD_WEAPON.capacity-loadout.magazine;
 const rounds=Math.max(0,Math.min(missing,loadout.reserve));
 return {ok:rounds>0,rounds,reason:missing<=0?'full':loadout.reserve<=0?'reserve':null};
}
export function reloadMagazine(loadout){const plan=reloadPlan(loadout);if(!plan.ok)return false;loadout.magazine+=plan.rounds;loadout.reserve-=plan.rounds;return true;}
export function spendRound(loadout){if(loadout.magazine<=0)return false;loadout.magazine--;return true;}
