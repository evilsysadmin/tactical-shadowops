import {assetUrl} from './assetUrl.js';
import {containerSummary,looseContainerItems} from './inventoryContainers.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {containerCells} from './inventoryGrid.js';

const stamps=new WeakMap();
const drags=new WeakMap();
const selections=new WeakMap();
const compartmentArt={backpack:'<path d="M17 9V6q7-5 14 0v3M13 13Q13 8 20 8h8q7 0 7 5l4 26q0 5-5 5H14q-5 0-5-5z" fill="#58634c"/><path d="M13 17h22v11H13zM16 31h16v10H16z" fill="#354334"/><path d="M15 20h18M18 34h12M9 29H5v10h6m28-10h4v10h-6" fill="none"/>',vest:'<path d="M11 5h8l5 8 5-8h8l6 17-5 22H10L5 22z" fill="#59674d"/><path d="M14 17h20v7H14zM12 27h7v13h-7zm9 0h6v13h-6zm8 0h7v13h-7z" fill="#354334"/><path d="M14 30h3m6 0h2m6 0h3"/>',belt:'<path d="M4 17q20-6 40 0v14q-20 6-40 0z" fill="#58634c"/><rect x="18" y="18" width="12" height="12" rx="2" fill="#9da78a"/><rect x="6" y="15" width="9" height="20" rx="2" fill="#344334"/><rect x="33" y="15" width="9" height="20" rx="2" fill="#344334"/>',pockets:'<path d="M11 9h26l4 28-17 8-17-8z" fill="#59674d"/><path d="M11 11h26l-4 13H15z" fill="#788368"/><path d="M14 30v7l10 5 10-5v-7" fill="none"/><circle cx="24" cy="20" r="2" fill="#b2b89e"/>',loose:'<path d="M5 18h38v25H5zM8 9h32l3 9H5z" fill="#59674d"/><path d="M5 25h38M18 19v12h12V19" fill="none"/>'};
function compartmentIcon(doc,id){const el=doc.createElement('span');el.className='field-compartment-art';el.setAttribute('aria-hidden','true');el.dataset.painted=id??'loose';el.style.setProperty?.('--kit-sheet','url("'+assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/kit-v1.webp')+'")');el.innerHTML='<svg viewBox="0 0 48 48" stroke="#a4af93" stroke-width="1.3" stroke-linejoin="round">'+compartmentArt[id??'loose']+'</svg>';return el;}
const explanation=reason=>({capacity:'Sin espacio disponible',container:'Necesita un compartimento',phase:'Espera tu turno',pause:'Pausa para organizar',busy:'Operativo ocupado',inactive:'Operación no activa','not-owned':'Objeto no disponible'}[reason]||'No disponible');
// Compact organization view; each loose item is shown once by its actual UID.
// Keep the overview visible, and the per-object controls behind disclosure.
export function renderContainerOrganizer(root,state,agent,{preview,move,previewUse,consume}={}){
 if(!root)return;
 const zones=containerSummary(state,agent),items=looseContainerItems(state,agent);
 const owner=agent?.serviceId??agent?.name,prior=selections.get(root),selected=prior?.owner===owner&&items.some(i=>i.uid===prior.uid)?prior.uid:null;
 const plans=items.map(item=>[null,...zones.map(z=>z.id)].map(target=>({target,plan:target===item.container?{ok:false,reason:'same'}:preview?.(item.uid,target)})));
 const selectedItem=items.find(i=>i.uid===selected),usePlan=selectedItem?.group==='consumables'&&selectedItem.artId==='medkit'?previewUse?.(selectedItem.uid):null;
 const stamp=JSON.stringify([owner,selected,zones,items,usePlan,plans.map(list=>list.map(({target,plan})=>[target,plan?.ok,plan?.reason]))]);
 if(stamps.get(root)===stamp)return;
 stamps.set(root,stamp);
 drags.delete(root);
 const doc=root.ownerDocument,overview=root.querySelector('[data-container-overview]'),list=root.querySelector('[data-container-items]');
 const anatomy=Array.from(root.closest('#operative-dossier')?.querySelectorAll('[data-anatomy-zone]')??[]);
 const targets=()=>[...anatomy,...overview.querySelectorAll('[data-container-zone]')];
 const targetZone=node=>node.dataset.anatomyZone??(node.dataset.containerZone==='loose'?null:node.dataset.containerZone);
 const clearTargets=()=>{for(const node of targets()){delete node.dataset.dropReady;delete node.dataset.dropAllowed;}};
 const beginDrag=(event,uid)=>{
  if(!event.dataTransfer)return;
  drags.set(root,uid);event.dataTransfer.setData('text/plain',uid);event.dataTransfer.effectAllowed='move';
  for(const node of targets())if(preview?.(uid,targetZone(node))?.ok)node.dataset.dropAllowed='true';
 };
 const endDrag=()=>{drags.delete(root);clearTargets();};
 clearTargets();
 // Rebuilding the grid replaces its controls; keep keyboard focus on the same item.
 const focusTile=(uid,options)=>Array.from(overview.querySelectorAll('[data-grid-object]')).find(el=>el.dataset.gridObject===uid)?.focus(options);
 const repaint=uid=>{selections.set(root,{owner,uid});stamps.delete(root);renderContainerOrganizer(root,state,agent,{preview,move,previewUse,consume});};
 // The silhouette mirrors actual occupancy and delegates to the same live
 // move validation as the grid. Native grid controls remain the keyboard path.
 for(const node of anatomy){
  const zone=zones.find(z=>z.id===node.dataset.anatomyZone);if(!zone)continue;
  const count=node.querySelector('[data-anatomy-count]');
  if(count)count.textContent=zone.used+'/'+zone.capacity+' u';
  const label=zone.name+': '+zone.used+'/'+zone.capacity+' u'+(zone.reserved?' · '+zone.reserved+' reservadas':'');
  node.setAttribute('aria-label',label);
  const title=node.querySelector('title')??doc.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=label;if(!title.parentNode)node.append(title);
  const assign=uid=>{
   if(!uid||!preview?.(uid,zone.id)?.ok)return false;
   const before=selections.get(root);selections.delete(root);
   if(move?.(uid,zone.id))return true;
   if(before)selections.set(root,before);return false;
  };
  if(selected&&preview?.(selected,zone.id)?.ok)node.dataset.dropAllowed='true';
  node.onclick=()=>assign(selected);
  node.ondragover=e=>{const uid=drags.get(root);if(!uid||!preview?.(uid,zone.id)?.ok)return;e.preventDefault();e.dataTransfer.dropEffect='move';node.dataset.dropReady='true';};
  node.ondragleave=()=>{delete node.dataset.dropReady;};
  node.ondrop=e=>{e.preventDefault();const uid=drags.get(root);endDrag();assign(uid);};
 }
 const status=root.querySelector('[data-grid-selection]');
 if(status)status.textContent=selectedItem?selectedItem.label+' · '+selectedItem.load+' u · '+(usePlan?.ok?'Usa el botiquín o elige un destino':'Elige un destino'):'';
 const tile=item=>{
  const button=doc.createElement('button');button.type='button';button.className='field-inventory-item';button.dataset.gridObject=item.uid;button.dataset.itemGroup=item.group;
  button.setAttribute('aria-label',item.label+' · '+item.load+' u');button.setAttribute('aria-pressed',String(selected===item.uid));button.title=item.label+' · '+item.load+' u';
  button.append(inventoryThumbnail(item.group,item.artId,doc,null,item.group==='weapons'&&!item.artId));
  const size=doc.createElement('small');size.textContent=item.load+' u';button.append(size);
  button.onclick=()=>{
   const focused=doc.activeElement===button;
   repaint(selected===item.uid?null:item.uid);
   if(focused)focusTile(item.uid,{preventScroll:true});
  };
  button.draggable=[null,...zones.map(z=>z.id)].some(t=>preview?.(item.uid,t)?.ok);
  button.ondragstart=e=>beginDrag(e,item.uid);
  button.ondragend=endDrag;
  return button;
 };
 const zoneView=(z,contents)=>{
  const box=doc.createElement('section'),header=doc.createElement('div'),label=doc.createElement('strong'),detail=doc.createElement('small'),grid=doc.createElement('div');
  box.dataset.containerZone=z.id??'loose';box.className='field-container';header.className='field-container-header';grid.className='field-container-grid';
  label.textContent=z.name;detail.textContent=z.id===null?contents.length+' objeto'+(contents.length===1?'':'s'):z.used+'/'+z.capacity+' u'+(z.reserved?' · '+z.reserved+' reservadas':'');
  header.append(compartmentIcon(doc,z.id),label,detail);box.append(header,grid);
  if(z.id===null){box.dataset.empty=String(contents.length===0);grid.classList.add('field-container-loose');for(const item of contents)grid.append(tile(item));if(!contents.length){const empty=doc.createElement('small');empty.textContent='Vacío';grid.append(empty);}}
  else{
   const layout=containerCells(z,contents);grid.style.setProperty('--container-columns',String(layout.columns));
   for(const cell of layout.cells){
    const node=cell.item?tile(cell.item):doc.createElement('span');
    if(!cell.item){node.className='field-inventory-cell'+(cell.reserved?' reserved':'');node.setAttribute('aria-hidden','true');if(cell.reserved)node.textContent='↩';}
    node.style.gridColumn='span '+cell.span;grid.append(node);
   }
  }
  const assign=uid=>{
   if(!uid||!preview?.(uid,z.id)?.ok)return false;
   // The move callback may redraw synchronously. Clear selection before it runs.
   const before=selections.get(root);selections.delete(root);
   if(move?.(uid,z.id))return true;
   if(before)selections.set(root,before);return false;
  };
  const canDrop=()=>{const uid=drags.get(root);return uid&&preview?.(uid,z.id)?.ok?uid:null;};
  box.ondragover=e=>{if(!canDrop())return;e.preventDefault();e.dataTransfer.dropEffect='move';box.dataset.dropReady='true';};
  box.ondragleave=()=>{delete box.dataset.dropReady;};
  box.ondrop=e=>{e.preventDefault();delete box.dataset.dropReady;const uid=canDrop();endDrag();assign(uid);};
  if(selectedItem&&selectedItem.container===z.id&&selectedItem.group==='consumables'&&selectedItem.artId==='medkit'&&previewUse){
   const button=doc.createElement('button');button.type='button';button.className='field-container-destination';button.dataset.useFieldMedkit=selected;
   button.disabled=!usePlan?.ok;
   button.textContent=usePlan?.ok?'Usar botiquín · +'+usePlan.healing+' HP · '+usePlan.ap+' AP':({healthy:'Salud completa',budget:'AP insuficientes',empty:'Sin botiquines',pause:'Pausa para curarte'}[usePlan?.reason]||'Botiquín no disponible');
   button.onclick=()=>{
    if(!previewUse(selected)?.ok)return;
    const before=selections.get(root),focused=doc.activeElement===button;
    selections.delete(root);
    if(consume?.(selected)){
     if(focused)overview.querySelector('[data-grid-object]')?.focus({preventScroll:true});
    }else if(before)selections.set(root,before);
   };
   box.append(button);
  }
  if(selectedItem&&selectedItem.container!==z.id){
   const plan=preview?.(selected,z.id),button=doc.createElement('button');button.type='button';button.className='field-container-destination';button.disabled=!plan?.ok;button.textContent=plan?.ok?(z.id===null?'Quitar del compartimento':'Guardar aquí'):explanation(plan?.reason);button.onclick=()=>{
    const focused=doc.activeElement===button;
    if(assign(selected)&&focused)focusTile(selected);
   };
   if(plan?.ok&&z.id!==null)button.setAttribute('aria-label','Guardar aquí: '+z.name);
   box.append(button);
  }
  return box;
 };
 overview.replaceChildren(zoneView({id:null,name:'Material sin guardar'},items.filter(i=>i.container===null)),...zones.map(z=>zoneView(z,items.filter(i=>i.container===z.id))));
 list.replaceChildren();
 if(!items.length){const empty=doc.createElement('small');empty.textContent='Sin objetos sueltos asignables';list.append(empty);return;}
 for(const [index,item] of items.entries()){
  const row=doc.createElement('label'),name=doc.createElement('span'),select=doc.createElement('select');
  row.dataset.containerItem=item.uid;row.dataset.itemGroup=item.group;name.textContent=item.label+' · '+item.load+' u';
  name.draggable=plans[index].some(({plan})=>plan?.ok);
  if(name.draggable)name.title='Arrastra a una zona o usa el selector';
  name.ondragstart=e=>{if(!name.draggable){e.preventDefault();return;}beginDrag(e,item.uid);};
  name.ondragend=endDrag;
  select.setAttribute('aria-label','Ubicación de '+item.label);select.disabled=!plans[index].some(({plan})=>plan?.ok);
  for(const {target,plan} of plans[index]){
   const option=doc.createElement('option'),current=target===item.container;
   option.value=target??'';option.textContent=(zones.find(z=>z.id===target)?.name??'Sin asignar')+(!current&&!plan?.ok?' · '+explanation(plan?.reason):'');
   option.selected=current;option.disabled=!current&&!plan?.ok;select.append(option);
  }
  select.onchange=()=>{
   const target=select.value||null,focused=doc.activeElement===select;
   if(!move?.(item.uid,target)){select.value=item.container??'';return;}
   if(focused){
    const replacement=Array.from(list.querySelectorAll('[data-container-item]')).find(el=>el.dataset.containerItem===item.uid)?.querySelector('select:not(:disabled)');
    if(replacement)replacement.focus({preventScroll:true});else focusTile(item.uid);
   }
  };
  row.append(name,select);list.append(row);
 }
}
