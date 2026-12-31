import {accessoryDefinition} from './accessoryCatalog.js';

// Describe only fictional catalog modifiers. No new balance constants.
export function accessoryGameEffects(id){
 const a=accessoryDefinition(id);if(!a)return [];
 const labels=[['damageScale','Daño'],['noiseScale','Ruido'],['rangeScale','Alcance'],['capacityScale','Capacidad nominal']];
 const effects=labels.flatMap(([key,label])=>{
  const delta=Math.round((a[key]-1)*100);
  return delta?[{label,value:(delta>0?'+':'')+delta+' %'}]:[];
 });
 if(a.handlingDelta)effects.push({label:'Manejo',value:(a.handlingDelta>0?'+':'')+a.handlingDelta});
 if(a.reloadApBonus)effects.push({label:'Coste de recarga por turnos',value:'+'+a.reloadApBonus+' AP'});
 return effects;
}
export function accessoryGameEffectLabel(id){
 return accessoryGameEffects(id).map(({label,value})=>label+' '+value).join(' · ');
}
export function createAccessoryEffectNote(id,doc=globalThis.document){
 const effects=accessoryGameEffectLabel(id);if(!effects)return null;
 const note=doc.createElement('small');note.className='accessory-effect-note';
 note.textContent='Efectos de juego: '+effects;return note;
}
