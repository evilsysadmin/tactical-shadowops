import {containerSummary,looseContainerItems} from './inventoryContainers.js';

const stamps=new WeakMap();
const explanation=reason=>({capacity:'Sin espacio disponible',phase:'Espera tu turno',pause:'Pausa para organizar',busy:'Operativo ocupado',inactive:'Operación no activa','not-owned':'Objeto no disponible'}[reason]||'No disponible');
// Compact organization view; each loose item is shown once by its actual UID.
// Keep the overview visible, and the per-object controls behind disclosure.
export function renderContainerOrganizer(root,state,agent,{preview,move}={}){
 if(!root)return;
 const zones=containerSummary(state,agent),items=looseContainerItems(state,agent);
 const plans=items.map(item=>[null,...zones.map(z=>z.id)].map(target=>({target,plan:target===item.container?{ok:false,reason:'same'}:preview?.(item.uid,target)})));
 const stamp=JSON.stringify([agent?.serviceId??agent?.name,zones,items,plans.map(list=>list.map(({target,plan})=>[target,plan?.ok,plan?.reason]))]);
 if(stamps.get(root)===stamp)return;
 stamps.set(root,stamp);
 const doc=root.ownerDocument,overview=root.querySelector('[data-container-overview]'),list=root.querySelector('[data-container-items]');
 overview.replaceChildren(...zones.map(z=>{
  const box=doc.createElement('div'),label=doc.createElement('strong'),detail=doc.createElement('small'),meter=doc.createElement('meter');
  box.dataset.containerZone=z.id;label.textContent=z.name;detail.textContent=z.used+'/'+z.capacity+' u'+(z.reserved?' · '+z.reserved+' reservadas':'');
  meter.min=0;meter.max=Math.max(z.capacity,z.used+z.reserved);meter.value=z.used+z.reserved;meter.setAttribute('aria-label',z.name+' · ocupado y reservado');
  box.append(label,detail,meter);return box;
 }));
 list.replaceChildren();
 if(!items.length){const empty=doc.createElement('small');empty.textContent='Sin objetos recuperados sueltos asignables';list.append(empty);return;}
 for(const [index,item] of items.entries()){
  const row=doc.createElement('label'),name=doc.createElement('span'),select=doc.createElement('select');
  row.dataset.containerItem=item.uid;name.textContent=item.label+' · '+item.load+' u';
  select.setAttribute('aria-label','Ubicación de '+item.label);select.disabled=!plans[index].some(({plan})=>plan?.ok);
  for(const {target,plan} of plans[index]){
   const option=doc.createElement('option'),current=target===item.container;
   option.value=target??'';option.textContent=(zones.find(z=>z.id===target)?.name??'Sin asignar')+(!current&&!plan?.ok?' · '+explanation(plan?.reason):'');
   option.selected=current;option.disabled=!current&&!plan?.ok;select.append(option);
  }
  select.onchange=()=>{const target=select.value||null;if(!move?.(item.uid,target))select.value=item.container??'';};
  row.append(name,select);list.append(row);
 }
}
