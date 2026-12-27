import {ammoQuality} from './ammunitionCatalog.js';
import {lootPatinaPreview} from './lootPatinaPreview.js';
import {weaponPatinaLabel} from './weaponPatina.js';
import {rackVisualIdentity,mountRackDisplayArt} from './rackWeaponArt.js';
import {caliberImage} from './caliberGuide.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {carriedLoot} from './carriedLoot.js';
import {carriedLoad} from './carriedLoad.js';
import {bodyLootZone,bodyLootZones,bodyLootGroup} from './bodyLootPresentation.js';
import {enemyBodyArt,enemyBodyMarker} from './enemyBodyArt.js';
import {ALL_ENEMY_PROFILES} from './enemyProfiles.js';
import {bodyLootConnector,consumableLootIcon} from './bodyLootDetails.js';

// Native modal; no mutable inventory copies. Every selection is revalidated
// by the current simulation before it can commit.
export function createLootDialog(dialog,{getSim,commit,focus,figure=()=>null}){
 const choices=dialog.querySelector('[data-loot-choices]'),carrier=dialog.querySelector('[data-loot-carrier]'),status=dialog.querySelector('[data-loot-status]'),consumables=dialog.querySelector('[data-loot-consumables]'),confirm=dialog.querySelector('[data-loot-confirm]');
 const takeAll=dialog.querySelector('[data-loot-take-all]');
 let session=null;
 const doc=dialog.ownerDocument;
 // Reuse the operative's anatomical artwork, with isolated SVG identifiers.
 // Only explicitly known enemy slots receive anatomical markers.
 const section=choices.parentElement;
 const body=doc.createElement('figure');body.className='body-loot-anatomy';
 let markerLayer=null,bodySvg=null,schematic=null,portrait=null,activeArt=null;
 const svgNS='http://www.w3.org/2000/svg';
 const source=doc.querySelector('#operative-dossier .inventory-anatomy svg');
 if(source){
  const svg=source.cloneNode(true);
  // The enemy search uses the silhouette only, never the recipient's storage controls.
  svg.querySelectorAll('.anatomy-storage-targets').forEach(node=>node.remove());
  for(const node of svg.querySelectorAll('[id]')){
   const old=node.id,next='loot-'+old;node.id=next;
   for(const target of svg.querySelectorAll('*'))for(const attr of [...target.attributes]){
    const value=attr.value.replaceAll('url(#'+old+')','url(#'+next+')');
    if(value!==attr.value)target.setAttribute(attr.name,value);
   }
  }
  svg.setAttribute('aria-hidden','true');bodySvg=svg;
  schematic=doc.createElementNS(svgNS,'g');
  for(const node of [...svg.children])if(!['defs','title','desc'].includes(node.localName))schematic.append(node);
  svg.append(schematic);
  markerLayer=doc.createElementNS(svgNS,'g');svg.append(markerLayer);body.append(svg);
 }
 const caption=doc.createElement('figcaption');caption.textContent='Registro corporal';body.append(caption);
 // Close-up art where it exists; otherwise the person as seen on the field.
 function showBodyArt(profile,guard){
  const seen=enemyBodyArt(profile)?null:figure(guard),art=enemyBodyArt(profile)??(seen&&{id:profile,name:ALL_ENEMY_PROFILES.find(p=>p.id===profile)?.name??'Registro corporal',url:seen.url});
  activeArt=null;portrait?.remove();portrait=null;
  if(schematic)schematic.removeAttribute('visibility');
  body.dataset.artState='fallback';caption.textContent=art?.name??ALL_ENEMY_PROFILES.find(p=>p.id===profile)?.name??'Registro corporal';
  if(!art||!bodySvg)return;
  const image=doc.createElementNS(svgNS,'image');portrait=image;
  image.setAttribute('x','22');image.setAttribute('y','0');image.setAttribute('width','136');image.setAttribute('height','300');
  image.setAttribute('opacity','0');
  body.dataset.artState='loading';
  image.addEventListener('load',()=>{
   if(portrait!==image)return;
   image.setAttribute('opacity','1');schematic.setAttribute('visibility','hidden');
   activeArt=art.id;body.dataset.artState='ready';renderMarkers();
  },{once:true});
  image.addEventListener('error',()=>{
   if(portrait!==image)return;
   image.remove();portrait=null;activeArt=null;body.dataset.artState='fallback';renderMarkers();
  },{once:true});
  bodySvg.insertBefore(image,markerLayer);image.setAttribute('href',art.url);
 }
 const layout=doc.createElement('div');layout.className='body-loot-layout';
 const heading=section.querySelector('h3');heading.remove();
 // Original containers stage the existing controls; regroup moves the nodes,
 // never clones inputs or their listeners.
 choices.remove();consumables.remove();
 const kit=doc.createElement('div');kit.className='body-loot-kit';
 const supplies=doc.createElement('div');supplies.className='body-loot-supplies';
 layout.append(kit,body,supplies);section.append(layout);
 const links=doc.createElementNS(svgNS,'svg');links.classList.add('body-loot-links');links.setAttribute('aria-hidden','true');layout.append(links);
 function drawLinks(){
  links.replaceChildren();if(!dialog.open||!markerLayer)return;
  const bounds=layout.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  links.setAttribute('viewBox','0 0 '+bounds.width+' '+bounds.height);
  for(const marker of markerLayer.querySelectorAll('[data-body-zone]')){
   const id=marker.dataset.bodyZone,group=layout.querySelector('[data-loot-location="'+id+'"]');if(!group)continue;
   const d=bodyLootConnector(bounds,marker.getBoundingClientRect(),group.getBoundingClientRect());if(!d)continue;
   const path=doc.createElementNS(svgNS,'path');path.setAttribute('d',d);path.dataset.bodyLink=id;path.classList.toggle('selected',marker.classList.contains('selected'));links.append(path);
  }
 }
 const observe=typeof ResizeObserver==='function'?new ResizeObserver(drawLinks):null;
 observe?.observe(layout);
 function regroup(){
  kit.replaceChildren();supplies.replaceChildren();
  const buckets=new Map();
  const add=(node,kind)=>{
   const label=kind==='equipment'?node:node.matches('label')?node:node.querySelector('label');
   const zone=bodyLootGroup(label?.dataset.bodyLootSlot,label?.dataset.lootGroup);
   if(!buckets.has(zone.id))buckets.set(zone.id,{zone,equipment:[],consumables:[]});
   buckets.get(zone.id)[kind].push(node);
   if(label){if(zone.id==='ground'||zone.id==='unknown')delete label.dataset.bodyLootSlot;
    else label.dataset.bodyLootSlot=zone.id;}
  };
  for(const node of [...choices.children])add(node,'equipment');
  for(const node of [...consumables.children])add(node,'consumables');
  for(const {zone,equipment,consumables:items} of [...buckets.values()].sort((a,b)=>a.zone.order-b.zone.order)){
   const group=doc.createElement('div');group.className='body-loot-location';group.dataset.lootLocation=zone.id;
   const title=doc.createElement('h3');title.textContent=zone.name;group.append(title);
   for(const [kind,nodes] of [['lootChoices',equipment],['lootConsumables',items]]){
    if(!nodes.length)continue;
    const host=doc.createElement('div');host.dataset[kind]='';host.append(...nodes);group.append(host);
   }
   (zone.side==='left'?kit:supplies).append(group);
  }
  kit.hidden=!kit.children.length;supplies.hidden=!supplies.children.length;
 }
 section.classList.add('body-loot-field');
 dialog.querySelector('h2').textContent='Registrar cuerpo';
 const receiver=doc.createElement('div');receiver.className='body-loot-receiver';
 const meter=doc.createElement('meter');meter.min=0;meter.max=1;meter.value=0;meter.setAttribute('aria-label','Carga prevista del operativo');
 carrier.before(receiver);receiver.append(carrier,meter);
 function annotate(node,slot){const zone=bodyLootZone(slot);if(zone)node.dataset.bodyLootSlot=zone.id;}
 function renderMarkers(){
  if(!markerLayer)return;
  markerLayer.replaceChildren();
  const nodes=[...layout.querySelectorAll('[data-body-loot-slot]')];
  for(const zone of bodyLootZones(nodes.map(n=>n.dataset.bodyLootSlot))){
   const selected=nodes.filter(n=>n.dataset.bodyLootSlot===zone.id).some(n=>[...n.querySelectorAll('input')].some(i=>i.type==='checkbox'?i.checked:Number(i.value)>0));
   const ring=doc.createElementNS('http://www.w3.org/2000/svg','circle');ring.dataset.bodyZone=zone.id;const group=layout.querySelector('[data-loot-location="'+zone.id+'"]');if(group)group.dataset.selected=String(selected);const point=enemyBodyMarker(activeArt,zone);ring.setAttribute('cx',point.x);ring.setAttribute('cy',point.y);ring.setAttribute('r','8');ring.setAttribute('class',selected?'body-loot-marker selected':'body-loot-marker');markerLayer.append(ring);
  }
  drawLinks();
 }

 const chosen=()=>[...layout.querySelectorAll('[data-loot-choices] input:checked')].map(e=>e.value);
 const selectedConsumables=()=>({rounds:Number(layout.querySelector('[data-loot-rounds]')?.value??0),keycards:Number(layout.querySelector('[data-loot-keycards]')?.value??0),medkit:!!layout.querySelector('[data-loot-medkit]')?.checked,...(layout.querySelector('[data-loot-jammer]')?.checked?{jammer:true}:{})});
 const selection=()=>({guard:session.guard,ids:chosen(),consumables:selectedConsumables()});
 const allSelection=()=>({guard:session.guard,ids:[...layout.querySelectorAll('[data-loot-choices] input')].map(e=>e.value),consumables:{
  rounds:Number(layout.querySelector('[data-loot-rounds]')?.max??0),
  keycards:Number(layout.querySelector('[data-loot-keycards]')?.max??0),
  medkit:!!layout.querySelector('[data-loot-medkit]'),
  ...(layout.querySelector('[data-loot-jammer]')?{jammer:true}:{})
 }});
 function fillAll(){
  for(const input of layout.querySelectorAll('input')){
   if(input.type==='checkbox')input.checked=true;
   else if(input.type==='number'){input.value=input.max;input.dispatchEvent(new Event('input',{bubbles:true}));}
  }
 }
 takeAll.onclick=()=>{
  if(!session)return;
  const sim=getSim();if(sim!==session.sim)return;
  const all=allSelection(),p=sim.previewSearch(session.index,all);
  if(p?.guard!==session.guard)return;
  if(p.ok){if(commit(session.index,all))dialog.close();else refresh();return;}
  if(p.reason==='capacity'){fillAll();refresh();return;}
  refresh();
 };
 function refresh(){
  if(!session)return;
  const sim=getSim(),a=sim.state.agents[session.index];
  const p=sim===session.sim&&a?sim.previewSearch(session.index,selection()):null;
  const invalidQuantity=[['rounds','la munición'],['keycards','las tarjetas']].map(([key,name])=>[layout.querySelector('[data-loot-'+key+']'),name]).find(([input])=>input&&(input.validity?.valid===false||!Number.isSafeInteger(Number(input.value))));
  const valid=!invalidQuantity&&p?.guard===session.guard&&p.ok;
  confirm.disabled=!valid;
  const bulk=sim===session.sim&&a?sim.previewSearch(session.index,allSelection()):null;
  const overCapacity=bulk?.guard===session.guard&&bulk.reason==='capacity';
  takeAll.disabled=bulk?.guard!==session.guard||(!bulk.ok&&!overCapacity);
  takeAll.textContent=overCapacity?'Marcar todo':'Coger todo';
  takeAll.title=overCapacity?'No cabe todo: marca el material para ajustar la carga':'Recoger todo el material disponible en una sola acción';
  const load=p?.load;
  const empty=chosen().length===0&&!selectedConsumables().rounds&&!selectedConsumables().keycards&&!selectedConsumables().medkit&&!selectedConsumables().jammer;
  if(load&&p.guard===session.guard){
   // Empty/invalid selections can carry the engine's full-source fallback
   // estimate; do not present that as selected load.
   const projected=empty||!p.ok&&p.reason!=='capacity'?load.current:load.current+load.added;
   meter.max=Math.max(1,load.capacity);meter.value=Math.min(meter.max,projected);meter.dataset.overload=String(projected>load.capacity);
  }
  renderMarkers();
  const excess=load?load.current+load.added-load.capacity:0;
  status.textContent=sim===session.sim&&a&&invalidQuantity?'Elige una cantidad entera entre 0 y '+invalidQuantity[0].max+' para '+invalidQuantity[1]+'.':p?.guard!==session.guard?'El inventario ha cambiado. Cierra y vuelve a abrir.':empty?(overCapacity?'No cabe todo. Selecciona qué llevar.':''):p.ok?'Carga al recoger: '+(load.current+load.added)+'/'+load.capacity+' u'+(p.ap?' · '+p.ap+' AP':''):p.reason==='capacity'&&excess>0?'Quita '+excess+' u para poder recoger la selección.':'Acción no disponible: vuelve a comprobar el inventario.';
 }
 function lootName(host,title,detail){
  host.className='body-loot-consumable-name';
  const strong=doc.createElement('strong'),small=doc.createElement('small');strong.textContent=title;small.textContent=detail;host.replaceChildren(strong,small);
 }
 function open(index,guard=undefined){
  if(dialog.open)return false;
  const sim=getSim(),p=sim.previewSearch(index,guard===undefined?null:{guard}),a=sim.state.agents[index];
  if(!p?.canSelect||!a)return false;
  session={sim,index,guard:p.guard};
  const enemy=sim.state.guards[p.guard];showBodyArt(enemy?.profile?.id,enemy);
  const sourceSlots=enemy?.bodySlots?.consumables??{};
  choices.replaceChildren(...p.choices.map(o=>{
   const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span'),load=doc.createElement('small');
   input.type='checkbox';input.value=o.uid;input.checked=false;input.addEventListener('change',refresh);
   label.dataset.lootGroup=o.group;name.textContent=o.name;const patina=lootPatinaPreview(o,doc);if(patina){const appearance=doc.createElement('small');appearance.className='loot-patina-label';appearance.textContent=weaponPatinaLabel(o.appearanceSeed);name.append(appearance,patina);}if(o.impression){const look=doc.createElement('small');look.className='loot-condition';look.textContent=o.impression;look.title='Impresión a simple vista. El estado exacto se sabe al analizarla.';name.append(look);}load.textContent=o.load+' u';load.title='Carga: '+o.load+' u';label.append(input,inventoryThumbnail(o.group,o.artId,doc,null,o.group==='weapons'&&!o.artId),name,load);
   if(o.group==='weapons'&&o.artId){const piece=doc.createElement('span');piece.className='loot-thumbnail loot-cutout';piece.setAttribute('aria-hidden','true');mountRackDisplayArt(piece,rackVisualIdentity(o.artId),o.appearanceSeed,0);label.append(piece);}
   annotate(label,o.slot);return label;
  }));
  const load=carriedLoad(a,carriedLoot(sim.state,a));
  carrier.textContent=a.name+' · Carga actual: '+load.total+'/'+load.capacity+' u';
  meter.max=Math.max(1,load.capacity);meter.value=Math.min(load.total,meter.max);meter.dataset.overload=String(load.overloaded);
  consumables.replaceChildren();
  const available=p.availableConsumables;
  if(p.incompatibleRounds){const note=doc.createElement('small');note.textContent=p.incompatibleRounds+' cartuchos '+p.roundsCaliber+' · incompatibles con el arma activa';consumables.append(note);}
  for(const [key,title,max] of [['rounds','Munición de reserva'+(p.roundsCaliber?' · '+p.roundsCaliber:'')+(ammoQuality(p.roundsQuality)?' · '+ammoQuality(p.roundsQuality).short:''),available.rounds],['keycards','Tarjeta de acceso',available.keycards]]){
   if(max<=0)continue;
   const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');
   input.type='number';input.min='0';input.max=String(max);input.step='1';input.value='0';input.dataset[key==='rounds'?'lootRounds':'lootKeycards']='';input.addEventListener('input',refresh);
   lootName(name,title,max+' disponible'+(max===1?'':'s'));const icon=consumableLootIcon(doc,key);
   if(key==='rounds'&&p.roundsCaliber){const round=doc.createElement('img');round.className='loot-round';round.alt='';round.src=(import.meta.env?.BASE_URL||'/').replace(/\/$/,'')+caliberImage(p.roundsCaliber);round.onload=()=>icon.querySelector('svg')?.remove();round.onerror=()=>round.remove();icon.append(round);}
   label.append(icon,name,input);annotate(label,sourceSlots[key]);
   const row=doc.createElement('div'),actions=doc.createElement('div'),all=doc.createElement('button');
   row.className='loot-quantity-row';actions.className='loot-quantity-actions';all.type='button';all.dataset.lootAll=key;
   function stepButton(step,text,verb){
    const button=doc.createElement('button');button.type='button';button.textContent=text;button.dataset.lootStep=String(step);
    button.setAttribute('aria-label',verb+(key==='rounds'?' un cartucho':' una tarjeta'));
    button.addEventListener('click',()=>{
     const value=Number(input.value)||0;
     // From a decimal, move to the next whole amount in the selected direction.
     setQuantity(Number.isInteger(value)?value+step:step>0?Math.ceil(value):Math.floor(value));
    });return button;
   }
   const less=stepButton(-1,'−','Quitar'),more=stepButton(1,'+','Añadir');
   // Let touch players clear a bulk choice without opening the number keyboard.
   const bulkSelected=()=>Number(input.value)===max;
   function updateBulkAction(){
    const clear=bulkSelected();
    all.textContent=clear?'Quitar':'Todo';
    const target=key==='rounds'?'toda la munición de reserva':'todas las tarjetas de acceso';
    all.setAttribute('aria-label',(clear?'Deseleccionar ':'Seleccionar ')+target);
   }
   function updateQuantityActions(){
    updateBulkAction();
    const focused=doc.activeElement,quantity=Number(input.value)||0;
    less.disabled=quantity<=0;more.disabled=quantity>=max;
    if(focused===less&&less.disabled)more.focus({preventScroll:true});
    if(focused===more&&more.disabled)less.focus({preventScroll:true});
   }
   function setQuantity(value){input.value=String(Math.max(0,Math.min(max,value)));updateQuantityActions();refresh();}
   input.addEventListener('input',updateQuantityActions);
   all.addEventListener('click',()=>setQuantity(bulkSelected()?0:max));
   updateQuantityActions();
   actions.append(less,more,all);row.append(label,actions);consumables.append(row);
  }
  if(available.medkit){const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');input.type='checkbox';input.dataset.lootMedkit='';input.addEventListener('change',refresh);lootName(name,'Botiquín','1 u');label.append(input,consumableLootIcon(doc,'medkit'),name);annotate(label,sourceSlots.medkit);consumables.append(label);}
  if(available.jammer){const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');input.type='checkbox';input.dataset.lootJammer='';input.addEventListener('change',refresh);lootName(name,'Inhibidor electrónico','1 carga · 1 u');label.append(input,consumableLootIcon(doc,'jammer'),name);annotate(label,sourceSlots.jammer);consumables.append(label);}
  regroup();
  refresh();dialog.showModal();
  // Reopening a search must not reuse the previous body's scroll position.
  dialog.scrollTop=0;section.parentElement.scrollTop=0;
  drawLinks();return true;
 }
 confirm.onclick=()=>{
  if(!session)return;refresh();if(confirm.disabled)return;
  if(commit(session.index,selection()))dialog.close();else refresh();
 };
 dialog.addEventListener('close',()=>{
  // Native close events are queued. A quick reopen may already own a new
  // session when the old close event is delivered; do not erase it or steal
  // focus from the newly opened modal.
  if(dialog.open)return;
  session=null;links.replaceChildren();focus();
 });
 return {open};
}
