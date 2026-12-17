import {SKILLS,skillTrainingProgress} from './skills.js';

// Show only committed partial progress. Do not prescribe actions or reward
// artificial grinding; ties remain ties, and capped skills are excluded.
export function trainingMilestones(service,operative){
 const progress=skillTrainingProgress(service,operative);
 const rows=SKILLS.flatMap(({id,name})=>{
  const p=progress[id];
  return p.maxed||!p.earned?[]:[{id,name,earned:p.earned,required:p.required,next:p.next}];
 });
 if(!rows.length)return [];
 const best=rows.reduce((a,b)=>a.earned*b.required>=b.earned*a.required?a:b);
 return rows.filter(r=>r.earned*best.required===best.earned*r.required);
}
export function trainingMilestoneLabel(service,operative){
 return trainingMilestones(service,operative).map(r=>r.name+' '+r.earned+'/'+r.required+' puntos · próximo nivel '+r.next).join(' | ');
}
const views=new WeakMap();
export function renderTrainingMilestones(stats,service,operative){
 if(!stats)return;
 let view=views.get(stats);
 if(!view){
  const doc=stats.ownerDocument,term=doc.createElement('dt'),value=doc.createElement('dd');
  term.textContent='Entrenamiento más próximo';value.title='Progreso parcial registrado en el historial de servicio, no recomendaciones de acciones.';
  stats.append(term,value);view={term,value};views.set(stats,view);
 }
 const label=trainingMilestoneLabel(service,operative);
 if(view.value.textContent!==label)view.value.textContent=label;
 view.term.hidden=view.value.hidden=!label;
}
