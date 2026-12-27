import {RESALE_PERCENT} from './tradePolicy.js';

// Fictional gameplay modifiers only. No real-world equipment specifications.
// Initial prototype permits one accessory per weapon slot, so choices compete.
const define=(id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus)=>Object.freeze({id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus});
export const ACCESSORIES=Object.freeze([
 define('suppressor','Silenciador',900,.55,.25,1,1,0),
 define('optic','Óptica táctica',750,.85,1,1.25,1,0),
 define('extended-mag','Cargador ampliado',600,1,1,1,1.4,1)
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
// What an accessory does, in the player's words and straight from its numbers.
export const ACCESSORY_NOTES=Object.freeze({
 suppressor:'Para que solo se entere quien lo recibe.',
 optic:'Un punto rojo donde va a ir la bala, aunque esté lejos.',
 'extended-mag':'Más tiempo disparando. También más hierro que encajar al recargar.'
});
export function accessoryEffects(id){
 const a=accessoryDefinition(id);if(!a)return [];
 const share=(label,scale,better)=>scale===1?null:{text:label+' '+(scale>1?'+':'−')+Math.round(Math.abs(scale-1)*100)+' %',good:scale>1===better};
 return [share('Ruido',a.noiseScale,false),share('Alcance',a.rangeScale,true),share('Cartuchos',a.capacityScale,true),share('Daño',a.damageScale,true),
  a.reloadApBonus?{text:'Recargar +'+a.reloadApBonus+' AP',good:false}:null].filter(Boolean);
}
