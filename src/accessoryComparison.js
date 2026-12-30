import {accessorySlotStats} from './accessoryLoadout.js';

// Compare actual fictional simulation values for a valid proposed assignment.
export function accessoryComparison(slot,plan){
 const current=accessorySlotStats(slot),next=plan?.ok?plan.stats:null;
 if(!current||!next)return [];
 return [['Daño base','damage',''],['Alcance óptimo','range',' cas.'],['Capacidad','capacity','']].flatMap(([label,key,unit])=>{
  const before=Number(current[key].toFixed(2)),after=Number(next[key].toFixed(2));
  return before===after?[]:[{label,before,after,unit}];
 });
}
export function createAccessoryComparison(slot,plan,doc=globalThis.document){
 const rows=accessoryComparison(slot,plan);
 if(!rows.length)return null;
 const note=doc.createElement('small');note.className='accessory-effect-note accessory-comparison';
 note.textContent='Cambio frente a tu carga actual: '+rows.map(({label,before,after,unit})=>label+' '+before+unit+' → '+after+unit).join(' · ');
 return note;
}
