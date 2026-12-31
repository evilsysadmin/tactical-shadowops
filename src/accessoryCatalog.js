import {RESALE_PERCENT} from './tradePolicy.js';

// Fictional gameplay modifiers only. No real-world equipment specifications.
// Muzzle, sight and magazine are three separate places: one part in each.
const define=(id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus,handlingDelta=0)=>Object.freeze({id,name,price,damageScale,noiseScale,rangeScale,capacityScale,reloadApBonus,handlingDelta});
// A can is made for a thread and a bore. A smaller round goes through a bigger
// one all the same, and more of the bang gets out with it.
const LOOSE=1.35;
const can=(id,name,short,price,handlingDelta,noiseScale,fit)=>Object.freeze({...define(id,name,price,1,noiseScale,1,1,0,handlingDelta),kind:'suppressor',short,fit:Object.freeze(fit)});
export const ACCESSORIES=Object.freeze([
 // The first one keeps the id every saved game already knows.
 can('suppressor','SilencerCo Osprey 45','Osprey 45',900,-8,.25,{calibers:['.45 ACP'],loose:['9 × 19 mm','.380 ACP','9 × 18 mm']}),
 can('obsidian-9','Rugged Obsidian 9','Obsidian 9',760,-6,.22,{calibers:['9 × 19 mm','.380 ACP','9 × 18 mm']}),
 can('mask-22','Dead Air Mask HD','Mask HD',380,-4,.14,{calibers:['.22 LR'],loose:['5,7 × 28 mm']}),
 can('skorpion-can','CZ vz. 61','vz. 61',340,-5,.22,{guns:['rata-9']}),
 can('rotex-46','B&T Rotex 4,6','Rotex 4,6',880,-7,.26,{calibers:['4,6 × 30 mm']}),
 can('pbs-1','PBS-1','PBS-1',520,-7,.38,{guns:['ak47']}),
 can('socom-556','SureFire SOCOM556-RC2','SOCOM556',1200,-8,.36,{calibers:['5,56 × 45 mm']}),
 define('optic','Óptica táctica',750,1,1,1.25,1,0,-4),
 define('extended-mag','Cargador ampliado',600,1,1,1,1.4,1)
]);
const byId=Object.freeze(Object.fromEntries(ACCESSORIES.map(a=>[a.id,a])));
export function accessoryDefinition(id){return typeof id==='string'&&Object.hasOwn(byId,id)?byId[id]:null;}
// What a gun wears is written as one text, 'obsidian-9+optic', so a game saved
// with a single part reads the same as ever.
export const PLACES=Object.freeze(['muzzle','sight','magazine']);
export const accessoryPlace=id=>{const a=accessoryDefinition(id);return !a?null:a.kind==='suppressor'?'muzzle':a.id==='optic'?'sight':'magazine';};
export const fittedParts=fitted=>typeof fitted==='string'?fitted.split('+').filter(accessoryDefinition):[];
export const partAt=(fitted,place)=>fittedParts(fitted).find(id=>accessoryPlace(id)===place)??null;
export function joinParts(parts){return PLACES.map(place=>parts.findLast(id=>accessoryPlace(id)===place)).filter(Boolean).join('+')||null;}
export const withPart=(fitted,id)=>joinParts([...fittedParts(fitted),id]);
export const withoutPart=(fitted,id)=>joinParts(fittedParts(fitted).filter(part=>part!==id));
// Everything worn, as if it were one part. Anything malformed is nothing.
export function fittedDefinition(fitted){
 const single=accessoryDefinition(fitted);if(single)return single;
 const parts=fittedParts(fitted);if(!parts.length||joinParts(parts)!==fitted)return null;
 const all=parts.map(accessoryDefinition),times=key=>all.reduce((n,a)=>n*a[key],1);
 return {id:fitted,name:all.map(a=>a.name).join(' · '),price:all.reduce((n,a)=>n+a.price,0),damageScale:times('damageScale'),noiseScale:times('noiseScale'),rangeScale:times('rangeScale'),capacityScale:times('capacityScale'),reloadApBonus:all.reduce((n,a)=>n+a.reloadApBonus,0),handlingDelta:all.reduce((n,a)=>n+a.handlingDelta,0)};
}
export const isSuppressor=id=>!!partAt(id,'muzzle');
export function accessoryFits(weapon,id){
 return fittedParts(id).every(part=>{const fit=accessoryDefinition(part).fit;
  return !fit||!!weapon&&(fit.guns?.includes(weapon.id)||fit.calibers?.includes(weapon.caliber)||fit.loose?.includes(weapon.caliber)||false);});
}
// What it goes on, for the label on the shelf.
export function accessoryFor(id){
 const a=accessoryDefinition(id),fit=a?.fit;if(!fit)return a?'Accesorio':'';
 return fit.guns?'Solo '+({'rata-9':'Škorpion',ak47:'AK-47'}[fit.guns[0]]??fit.guns[0]):fit.calibers.slice(0,2).join(' · ');
}
export function accessoryResalePrice(id){const a=accessoryDefinition(id);return a?Math.floor(a.price*RESALE_PERCENT/100):null;}
export function effectiveAccessoryStats(weapon,id=null){
 const a=accessoryFits(weapon,id)?fittedDefinition(id):null,noise=a?.noiseScale??1;
 const capacity=Math.max(1,Math.min(weapon.capacity+weapon.initialReserve,Math.round(weapon.capacity*(a?.capacityScale??1))));
 return {...weapon,handling:(weapon.handling??0)+(a?.handlingDelta??0),damage:Math.max(1,Math.round(weapon.damage*(a?.damageScale??1))),range:weapon.range*(a?.rangeScale??1),capacity,
  initialReserve:weapon.initialReserve+weapon.capacity-capacity,noiseScale:a&&fittedParts(id).some(part=>accessoryDefinition(part).fit?.loose?.includes(weapon.caliber))?Math.round(noise*LOOSE*100)/100:noise,reloadApBonus:a?.reloadApBonus??0,accessory:a?.id??null};
}
// What an accessory does, in the player's words and straight from its numbers.
export const ACCESSORY_NOTES=Object.freeze({
 suppressor:'Cuadrado, para que no tape las miras. Hecho para el .45; un 9 mm también pasa, aunque se le oye más.',
 'obsidian-9':'Se desenrosca por la mitad cuando hay que correr. 9 mm y hermanos pequeños.',
 'mask-22':'En un .22 solo se oye la corredera.',
 'skorpion-can':'Salió de la misma fábrica que la Škorpion, y solo le entra a ella.',
 'rotex-46':'Suizo. Para los calibres raros de HK.',
 'pbs-1':'Soviético, con una pieza de goma dentro. Para el AK y nada más.',
 'socom-556':'Un 5,56 nunca es discreto. Con esto, al menos, no saben de dónde viene.',
 optic:'Un punto rojo donde va a ir la bala, aunque esté lejos.',
 'extended-mag':'Más tiempo disparando. También más hierro que encajar al recargar.'
});
export function accessoryEffects(id){
 const a=accessoryDefinition(id);if(!a)return [];
 const share=(label,scale,better)=>scale===1?null:{text:label+' '+(scale>1?'+':'−')+Math.round(Math.abs(scale-1)*100)+' %',good:scale>1===better};
 return [share('Ruido',a.noiseScale,false),share('Alcance',a.rangeScale,true),share('Cartuchos',a.capacityScale,true),share('Daño',a.damageScale,true),a.handlingDelta?{text:'Manejo '+a.handlingDelta,good:a.handlingDelta>0}:null,
  a.reloadApBonus?{text:'Recargar +'+a.reloadApBonus+' AP',good:false}:null].filter(Boolean);
}
