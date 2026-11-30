import {RESALE_PERCENT} from './armoryEconomy.js';

// Fictional gameplay modifiers only. No real-world equipment specifications.
// Initial prototype permits one accessory per weapon slot, so choices compete.
const define=(id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus)=>Object.freeze({id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus});
export const ACCESSORIES=Object.freeze([
 define('suppressor','Silenciador',300,.55,.4,1,1,0),
 define('optic','Óptica táctica',250,.85,1,1.25,1,0),
 define('extended-mag','Cargador ampliado',200,1,1,1,1.4,1)
]);
const byId=Object.freeze(Object.fromEntries(ACCESSORIES.map(a=>[a.id,a])));
export function accessoryDefinition(id){return typeof id==='string'&&Object.hasOwn(byId,id)?byId[id]:null;}
export function accessoryResalePrice(id){const a=accessoryDefinition(id);return a?Math.floor(a.price*RESALE_PERCENT/100):null;}
export function effectiveAccessoryStats(weapon,id=null){
 const a=accessoryDefinition(id);
 const capacity=Math.max(1,Math.min(weapon.capacity+weapon.initialReserve,Math.round(weapon.capacity*(a?.capacityScale??1))));
 return {...weapon,damage:Math.max(1,Math.round(weapon.damage*(a?.damageScale??1))),range:weapon.range*(a?.rangeScale??1),capacity,
  initialReserve:weapon.initialReserve+weapon.capacity-capacity,noiseScale:a?.noiseScale??1,reloadApBonus:a?.reloadApBonus??0,accessory:a?.id??null};
}
