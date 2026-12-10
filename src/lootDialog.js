import {inventoryThumbnail} from './inventoryThumbnail.js';
import {carriedLoot} from './carriedLoot.js';
import {carriedLoad} from './carriedLoad.js';
import {visibleWeaponArtModel} from './equipmentMarkings.js';
import {isUnidentifiedSlot} from './accessoryLoadout.js';
import {containerSummary} from './inventoryContainers.js';

// Native modal; no mutable inventory copies. Every selection is revalidated
// by the current simulation before it can commit.
export function createLootDialog(dialog,{getSim,commit,focus}){
 const choices=dialog.querySelector('[data-loot-choices]'),carrier=dialog.querySelector('[data-loot-carrier]'),status=dialog.querySelector('[data-loot-status]'),consumables=dialog.querySelector('[data-loot-consumables]'),confirm=dialog.querySelector('[data-loot-confirm]');
 let session=null;
 const doc=dialog.ownerDocument;
 const recipient=dialog.querySelector('[data-loot-recipient]'),context=dialog.querySelector('[data-loot-context]');
 const icons={rounds:'<path d="M10 26V9l3-6 3 6v17zM21 26V9l3-6 3 6v17zM32 26V9l3-6 3 6v17z" fill="#bda06b"/><path d="M10 19h6m5 0h6m5 0h6" stroke="#574a36" stroke-width="2"/><rect x="5" y="25" width="38" height="16" rx="2" fill="#69735a" stroke="#b3b697"/><path d="M8 32h32M15 27v12m18-12v12" stroke="#333d30"/>',keycards:'<rect x="4" y="10" width="40" height="28" rx="3" fill="#919e92" stroke="#c6cbbb"/><path d="M5 18h38" stroke="#874d41" stroke-width="5"/><rect x="10" y="24" width="9" height="7" fill="#c4b57e"/><path d="M24 25h14m-14 5h14m-14 4h9" stroke="#3b483f"/>',medkit:'<rect x="6" y="14" width="36" height="27" rx="5" fill="#6b795c" stroke="#b2bca1"/><path d="M17 14V8h14v6" fill="none" stroke="#aeb99e" stroke-width="3"/><path d="M24 21v13m-6.5-6.5h13" stroke="#e1e2ca" stroke-width="4"/>',jammer:'<rect x="14" y="13" width="20" height="29" rx="3" fill="#53665a" stroke="#aab7a4"/><path d="M18 13V5M20 20h8M20 25h8M7 12l-3 4 3 4M41 12l3 4-3 4" fill="none" stroke="#b9ccae" stroke-width="2"/><circle cx="24" cy="33" r="3" fill="#c6c68b"/>'};
 function icon(key){const el=doc.createElement('span');el.className='loot-object-art';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="0 0 48 48">'+icons[key]+'</svg>';return el;}
 function renderRecipient(sim,a){recipient.replaceChildren();const slots=doc.createElement('div');slots.className='loot-worn-slots';for(const key of ['primary','secondary']){const slot=a.loadout.slots[key],box=doc.createElement('div'),label=doc.createElement('small');label.textContent=key==='primary'?'Principal':'Secundaria';box.append(label);if(slot?.weapon){const model=isUnidentifiedSlot(slot)?visibleWeaponArtModel(slot.weapon,slot.markingVisibility):slot.weapon;box.append(inventoryThumbnail('weapons',model,doc,model?slot.accessory:null,!model));}else{const empty=doc.createElement('span');empty.textContent='Vacía';box.append(empty);}slots.append(box);}recipient.append(slots);const zones=doc.createElement('div');zones.className='loot-receiver-zones';for(const z of containerSummary(sim.state,a)){const zone=doc.createElement('div'),name=doc.createElement('small'),grid=doc.createElement('div');name.textContent=z.name;grid.className='loot-receiver-cells';grid.style.setProperty('--cells',String(z.id==='backpack'?4:z.capacity));for(let i=0;i<z.capacity;i++){const cell=doc.createElement('span');cell.dataset.filled=String(i<z.used+z.reserved);grid.append(cell);}zone.append(name,grid);zones.append(zone);}recipient.append(zones);const note=doc.createElement('small');note.textContent='Espacio de objetos guardados · la recogida se valida por carga total.';recipient.append(note);}
 const chosen=()=>[...choices.querySelectorAll('input:checked')].map(e=>e.value);
 const selectedConsumables=()=>({rounds:Number(consumables.querySelector('[data-loot-rounds]')?.value??0),keycards:Number(consumables.querySelector('[data-loot-keycards]')?.value??0),medkit:!!consumables.querySelector('[data-loot-medkit]')?.checked,...(consumables.querySelector('[data-loot-jammer]')?.checked?{jammer:true}:{})});
 const selection=()=>({guard:session.guard,ids:chosen(),consumables:selectedConsumables()});
 function refresh(){
  if(!session)return;
  const sim=getSim(),a=sim.state.agents[session.index];
  const p=sim===session.sim&&a?sim.previewSearch(session.index,selection()):null;
  const valid=p?.guard===session.guard&&p.ok;
  confirm.disabled=!valid;
  const load=p?.load;
  status.textContent=p?.guard!==session.guard?'El inventario ha cambiado. Cierra y vuelve a abrir.':chosen().length===0&&!selectedConsumables().rounds&&!selectedConsumables().keycards&&!selectedConsumables().medkit&&!selectedConsumables().jammer?'Selecciona al menos un objeto.':p.ok?'Carga al recoger: '+(load.current+load.added)+'/'+load.capacity+' u'+(p.ap?' · '+p.ap+' AP':''):p.reason==='capacity'?'Capacidad insuficiente para la selección.':'Acción no disponible: vuelve a comprobar el inventario.';
 }
 function open(index,guard=undefined){
  if(dialog.open)return false;
  const sim=getSim(),p=sim.previewSearch(index,guard===undefined?null:{guard}),a=sim.state.agents[index];
  if(!p?.canSelect||!a)return false;
  session={sim,index,guard:p.guard};
  choices.replaceChildren(...p.choices.map(o=>{
   const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span'),load=doc.createElement('small');
   input.type='checkbox';input.value=o.uid;input.checked=false;input.addEventListener('change',refresh);
   name.textContent=o.name;load.textContent=o.load+' u';label.append(input,inventoryThumbnail(o.group,o.artId,doc,null,o.group==='weapons'&&!o.artId),name,load);return label;
  }));
  const load=carriedLoad(a,carriedLoot(sim.state,a));
  const count=p.choices.length+Object.values(p.availableConsumables).filter(n=>n>0).length;
  context.textContent='Guardia neutralizado · '+count+' tipos de material';renderRecipient(sim,a);
  choices.hidden=!p.choices.length;
  carrier.textContent=a.name+' · Carga actual: '+load.total+'/'+load.capacity+' u';
  consumables.replaceChildren();
  const available=p.availableConsumables;
  for(const [key,title,max] of [['rounds','Munición de reserva',available.rounds],['keycards','Tarjeta de acceso',available.keycards]]){
   if(max<=0)continue;
   const row=doc.createElement('div'),label=doc.createElement('label'),name=doc.createElement('span'),input=doc.createElement('input'),actions=doc.createElement('div'),amount=doc.createElement('output');
   row.className='loot-quantity-row';input.type='hidden';input.setAttribute('max',String(max));input.value='0';input.dataset[key==='rounds'?'lootRounds':'lootKeycards']='';
   label.className='loot-quantity-title';name.textContent=title+' ('+max+' disponible'+(max===1?'':'s')+')';label.append(icon(key),name,input);
   actions.className='loot-quantity-actions';amount.setAttribute('aria-live','polite');
   const controls=[];
   function set(n){input.value=String(Math.max(0,Math.min(max,n)));amount.textContent=input.value+'/'+max;row.dataset.selected=String(Number(input.value)>0);for(const [button,disabled] of controls)button.disabled=disabled(Number(input.value));refresh();}
   function action(text,aria,fn,disabled){const b=doc.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',aria);b.onclick=()=>set(fn(Number(input.value)));controls.push([b,disabled]);actions.append(b);return b;}
   const clear=action('−','Quitar uno de '+title,n=>n-1,n=>n===0);clear.dataset.lootMinus=key;actions.append(amount);
   const one=action('+1','Añadir uno de '+title,n=>n+1,n=>n===max);one.dataset.lootPlus=key;
   if(max>5){const five=action('+5','Añadir cinco de '+title,n=>n+5,n=>n===max);five.dataset.lootFive=key;}
   const all=action('Todo',key==='rounds'?'Seleccionar toda la munición de reserva':'Seleccionar todas las tarjetas de acceso',()=>max,n=>n===max);all.dataset.lootAll=key;
   const reset=action('Quitar','Quitar selección de '+title,()=>0,n=>n===0);reset.dataset.lootClear=key;
   row.append(label,actions);consumables.append(row);set(0);
  }
  for(const [key,name] of [['medkit','Botiquín · 1 u'],['jammer','Inhibidor electrónico · 1 carga · 1 u']]){
   if(!available[key])continue;
   const label=doc.createElement('label'),input=doc.createElement('input'),title=doc.createElement('span');input.type='checkbox';input.dataset[key==='medkit'?'lootMedkit':'lootJammer']='';input.addEventListener('change',refresh);title.textContent=name;label.className='loot-single';label.append(icon(key),title,input);consumables.append(label);
  }
  consumables.hidden=!consumables.children.length;
  refresh();dialog.showModal();return true;
 }
 confirm.onclick=()=>{
  if(!session)return;refresh();if(confirm.disabled)return;
  if(commit(session.index,selection()))dialog.close();else refresh();
 };
 dialog.addEventListener('close',()=>{session=null;focus();});
 return {open};
}
