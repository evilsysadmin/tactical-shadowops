import {containerSummary,looseContainerItems} from './inventoryContainers.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {containerCells} from './inventoryGrid.js';

const stamps=new WeakMap();
const drags=new WeakMap();
const selections=new WeakMap();
const explanation=reason=>({capacity:'Sin espacio disponible',phase:'Espera tu turno',pause:'Pausa para organizar',busy:'Operativo ocupado',inactive:'Operación no activa','not-owned':'Objeto no disponible'}[reason]||'No disponible');
// Compact organization view; each loose item is shown once by its actual UID.
// Keep the overview visible, and the per-object controls behind disclosure.
export function renderContainerOrganizer(root,state,agent,{preview,move}={}){
 if(!root)return;
 const zones=containerSummary(state,agent),items=looseContainerItems(state,agent);
 const owner=agent?.serviceId??agent?.name,prior=selections.get(root),selected=prior?.owner===owner&&items.some(i=>i.uid===prior.uid)?prior.uid:null;
 const plans=items.map(item=>[null,...zones.map(z=>z.id)].map(target=>({target,plan:target===item.container?{ok:false,reason:'same'}:preview?.(item.uid,target)})));
 const stamp=JSON.stringify([owner,selected,zones,items,plans.map(list=>list.map(({target,plan})=>[target,plan?.ok,plan?.reason]))]);
 if(stamps.get(root)===stamp)return;
 stamps.set(root,stamp);
 drags.delete(root);
 const doc=root.ownerDocument,overview=root.querySelector('[data-container-overview]'),list=root.querySelector('[data-container-items]');
 const repaint=uid=>{selections.set(root,{owner,uid});stamps.delete(root);renderContainerOrganizer(root,state,agent,{preview,move});};
 const selectedItem=items.find(i=>i.uid===selected);
 const status=root.querySelector('[data-grid-selection]');
 if(status)status.textContent=selectedItem?selectedItem.label+' · '+selectedItem.load+' u · Elige un destino':'Toca un objeto y después un contenedor, o arrástralo.';
 const tile=item=>{
  const button=doc.createElement('button');button.type='button';button.className='field-inventory-item';button.dataset.gridObject=item.uid;
  button.setAttribute('aria-label',item.label+' · '+item.load+' u');button.setAttribute('aria-pressed',String(selected===item.uid));button.title=item.label+' · '+item.load+' u';
  button.append(inventoryThumbnail(item.group,item.artId,doc,null,item.group==='weapons'&&!item.artId));
  const size=doc.createElement('small');size.textContent=item.load+' u';button.append(size);
  button.onclick=()=>repaint(selected===item.uid?null:item.uid);
  button.draggable=[null,...zones.map(z=>z.id)].some(t=>preview?.(item.uid,t)?.ok);
  button.ondragstart=e=>{drags.set(root,item.uid);e.dataTransfer.setData('text/plain',item.uid);e.dataTransfer.effectAllowed='move';};
  button.ondragend=()=>{drags.delete(root);for(const box of overview.querySelectorAll('[data-drop-ready]'))delete box.dataset.dropReady;};
  return button;
 };
 const zoneView=(z,contents)=>{
  const box=doc.createElement('section'),header=doc.createElement('div'),label=doc.createElement('strong'),detail=doc.createElement('small'),grid=doc.createElement('div');
  box.dataset.containerZone=z.id??'loose';box.className='field-container';header.className='field-container-header';grid.className='field-container-grid';
  label.textContent=z.name;detail.textContent=z.id===null?contents.length+' objeto'+(contents.length===1?'':'s'):z.used+'/'+z.capacity+' u'+(z.reserved?' · '+z.reserved+' reservadas':'');
  header.append(label,detail);box.append(header,grid);
  if(z.id===null){grid.classList.add('field-container-loose');for(const item of contents)grid.append(tile(item));if(!contents.length){const empty=doc.createElement('small');empty.textContent='Vacío';grid.append(empty);}}
  else{
   const layout=containerCells(z,contents);grid.style.setProperty('--container-columns',String(layout.columns));
   for(const cell of layout.cells){
    const node=cell.item?tile(cell.item):doc.createElement('span');
    if(!cell.item){node.className='field-inventory-cell'+(cell.reserved?' reserved':'');node.setAttribute('aria-hidden','true');if(cell.reserved)node.textContent='↩';}
    node.style.gridColumn='span '+cell.span;grid.append(node);
   }
  }
  const assign=uid=>{if(uid&&preview?.(uid,z.id)?.ok&&move?.(uid,z.id)){selections.delete(root);return true;}return false;};
  const canDrop=()=>{const uid=drags.get(root);return uid&&preview?.(uid,z.id)?.ok?uid:null;};
  box.ondragover=e=>{if(!canDrop())return;e.preventDefault();e.dataTransfer.dropEffect='move';box.dataset.dropReady='true';};
  box.ondragleave=()=>{delete box.dataset.dropReady;};
  box.ondrop=e=>{e.preventDefault();delete box.dataset.dropReady;const uid=canDrop();drags.delete(root);assign(uid);};
  if(selectedItem&&selectedItem.container!==z.id){
   const plan=preview?.(selected,z.id),button=doc.createElement('button');button.type='button';button.className='field-container-destination';button.disabled=!plan?.ok;button.textContent=plan?.ok?'Guardar aquí':explanation(plan?.reason);button.onclick=()=>assign(selected);box.append(button);
  }
  return box;
 };
 overview.replaceChildren(zoneView({id:null,name:'Material sin guardar'},items.filter(i=>i.container===null)),...zones.map(z=>zoneView(z,items.filter(i=>i.container===z.id))));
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
