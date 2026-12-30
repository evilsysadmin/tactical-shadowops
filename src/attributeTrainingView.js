import {TRAINABLE_ATTRIBUTES,skillsFromTotals,attributeTraining,attributeUpgradeQuote} from './skills.js';
const views=new WeakMap();
export function renderAttributeTraining(anchor,{service,identity,allowed,buy}){
 if(!anchor)return;
 let view=views.get(anchor);
 if(!view){
  const doc=anchor.ownerDocument,term=doc.createElement('dt'),cell=doc.createElement('dd'),details=doc.createElement('details'),summary=doc.createElement('summary'),rows=doc.createElement('div'),status=doc.createElement('p');
  term.textContent='Desarrollo individual';details.className='dossier-journal';status.setAttribute('role','status');
  details.append(summary,rows,status);cell.append(details);anchor.append(term,cell);
  view={summary,rows,status,identity:null,stamp:null};views.set(anchor,view);
 }
 const training=attributeTraining(service),available=Math.max(0,service.xp-training.spent),skills=skillsFromTotals(service,identity);
 if(view.identity!==identity){view.identity=identity;view.status.textContent='';}
 view.summary.textContent=available+' XP disponibles · '+training.spent+' XP invertidas';
 const stamp=JSON.stringify([identity,allowed,service.xp,training,skills,service.practised]);
 if(view.stamp===stamp)return;view.stamp=stamp;
 const doc=anchor.ownerDocument;
 view.rows.replaceChildren(...TRAINABLE_ATTRIBUTES.map(({id,name})=>{
  const row=doc.createElement('div'),button=doc.createElement('button'),quote=attributeUpgradeQuote(service,id,identity);
  row.className='inventory-slot-stat';button.type='button';
  button.textContent=name+' '+quote.value+(quote.reason==='cap'?' · Máx.':' · +'+quote.gain+' ('+quote.cost+' XP)');
  button.disabled=!allowed||!quote.ok;
  button.onclick=()=>{
   const result=buy(identity,id,{xp:service.xp,spent:training.spent,value:quote.value});
   view.status.textContent=result.accepted?'Atributo mejorado.':result.reason==='storage'?'No se pudo guardar.':result.reason==='stale'?'El expediente ha cambiado.':'Mejora no disponible.';
  };
  row.append(button);return row;
 }));
}
