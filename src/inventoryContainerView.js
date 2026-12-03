import {containerSummary,looseContainerItems} from './inventoryContainers.js';

const stamps=new WeakMap();
const drags=new WeakMap();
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
 drags.delete(root);
 const doc=root.ownerDocument,overview=root.querySelector('[data-container-overview]'),list=root.querySelector('[data-container-items]');
 overview.replaceChildren(...zones.map(z=>{
  const box=doc.createElement('div'),label=doc.createElement('strong'),detail=doc.createElement('small'),meter=doc.createElement('meter');
  box.dataset.containerZone=z.id;label.textContent=z.name;detail.textContent=z.used+'/'+z.capacity+' u'+(z.reserved?' · '+z.reserved+' reservadas':'');
  meter.min=0;meter.max=Math.max(z.capacity,z.used+z.reserved);meter.value=z.used+z.reserved;meter.setAttribute('aria-label',z.name+' · ocupado y reservado');
  box.title='Arrastra un objeto suelto aquí';
  const canDrop=()=>{const uid=drags.get(root);return uid&&preview?.(uid,z.id)?.ok?uid:null;};
  box.ondragover=e=>{if(!canDrop())return;e.preventDefault();e.dataTransfer.dropEffect='move';box.dataset.dropReady='true';};
  box.ondragleave=()=>{delete box.dataset.dropReady;};
  box.ondrop=e=>{e.preventDefault();delete box.dataset.dropReady;const uid=canDrop();drags.delete(root);if(uid)move?.(uid,z.id);};
  box.append(label,detail,meter);return box;
 }));
 list.replaceChildren();
 if(!items.length){const empty=doc.createElement('small');empty.textContent='Sin objetos recuperados sueltos asignables';list.append(empty);return;}
 for(const [index,item] of items.entries()){
  const row=doc.createElement('label'),name=doc.createElement('span'),select=doc.createElement('select');
  row.dataset.containerItem=item.uid;name.textContent=item.label+' · '+item.load+' u';
  name.draggable=plans[index].some(({plan})=>plan?.ok);
  if(name.draggable)name.title='Arrastra a una zona o usa el selector';
  name.ondragstart=e=>{if(!name.draggable){e.preventDefault();return;}drags.set(root,item.uid);e.dataTransfer.setData('text/plain',item.uid);e.dataTransfer.effectAllowed='move';};
  name.ondragend=()=>{drags.delete(root);for(const box of overview.querySelectorAll('[data-drop-ready]'))delete box.dataset.dropReady;};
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
