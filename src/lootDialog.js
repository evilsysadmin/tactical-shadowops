import {inventoryThumbnail} from './inventoryThumbnail.js';
import {carriedLoot} from './carriedLoot.js';
import {carriedLoad} from './carriedLoad.js';

// Native modal; no mutable inventory copies. Every selection is revalidated
// by the current simulation before it can commit.
export function createLootDialog(dialog,{getSim,commit,focus}){
 const choices=dialog.querySelector('[data-loot-choices]'),carrier=dialog.querySelector('[data-loot-carrier]'),status=dialog.querySelector('[data-loot-status]'),consumables=dialog.querySelector('[data-loot-consumables]'),confirm=dialog.querySelector('[data-loot-confirm]');
 let session=null;
 const doc=dialog.ownerDocument;
 // Reuse the operative's anatomical artwork, with isolated SVG identifiers.
 // The enemy ledger has no anatomical coordinates: zones are visual groupings only.
 const section=choices.parentElement;
 const body=doc.createElement('figure');body.className='body-loot-anatomy';
 const source=doc.querySelector('#operative-dossier .inventory-anatomy svg');
 if(source){
  const svg=source.cloneNode(true);
  for(const node of svg.querySelectorAll('[id]')){
   const old=node.id,next='loot-'+old;node.id=next;
   for(const target of svg.querySelectorAll('*'))for(const attr of [...target.attributes]){
    const value=attr.value.replaceAll('url(#'+old+')','url(#'+next+')');
    if(value!==attr.value)target.setAttribute(attr.name,value);
   }
  }
  svg.setAttribute('aria-hidden','true');body.append(svg);
 }
 const caption=doc.createElement('figcaption');caption.textContent='Registro corporal';body.append(caption);
 const layout=doc.createElement('div');layout.className='body-loot-layout';
 const heading=section.querySelector('h3');heading.textContent='Equipo recuperable';
 const kit=doc.createElement('div');kit.className='body-loot-kit';
 kit.append(heading,choices);
 const supplies=doc.createElement('div');supplies.className='body-loot-supplies';
 const suppliesTitle=doc.createElement('h3');suppliesTitle.textContent='Suministros';
 supplies.append(suppliesTitle,consumables);
 layout.append(kit,body,supplies);section.append(layout);
 section.classList.add('body-loot-field');
 dialog.querySelector('h2').textContent='Registrar cuerpo';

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
   label.dataset.lootGroup=o.group;name.textContent=o.name;load.textContent=o.load+' u';label.append(input,inventoryThumbnail(o.group,o.artId,doc,null,o.group==='weapons'&&!o.artId),name,load);return label;
  }));
  const load=carriedLoad(a,carriedLoot(sim.state,a));
  carrier.textContent=a.name+' · Carga actual: '+load.total+'/'+load.capacity+' u';
  consumables.replaceChildren();
  const available=p.availableConsumables;
  for(const [key,title,max] of [['rounds','Munición de reserva',available.rounds],['keycards','Tarjeta de acceso',available.keycards]]){
   if(max<=0)continue;
   const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');
   input.type='number';input.min='0';input.max=String(max);input.step='1';input.value='0';input.dataset[key==='rounds'?'lootRounds':'lootKeycards']='';input.addEventListener('input',refresh);
   name.textContent=title+' ('+max+' disponible'+(max===1?'':'s')+')';label.append(name,input);
   const row=doc.createElement('div'),all=doc.createElement('button');
   row.className='loot-quantity-row';all.type='button';all.textContent='Todo';all.dataset.lootAll=key;
   all.setAttribute('aria-label',key==='rounds'?'Seleccionar toda la munición de reserva':'Seleccionar todas las tarjetas de acceso');
   all.addEventListener('click',()=>{input.value=input.max;refresh();});
   row.append(label,all);consumables.append(row);
  }
  if(available.medkit){const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');input.type='checkbox';input.dataset.lootMedkit='';input.addEventListener('change',refresh);name.textContent='Botiquín · 1 u';label.append(input,name);consumables.append(label);}
  if(available.jammer){const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');input.type='checkbox';input.dataset.lootJammer='';input.addEventListener('change',refresh);name.textContent='Inhibidor electrónico · 1 carga · 1 u';label.append(input,name);consumables.append(label);}
  consumables.hidden=!consumables.children.length;
  supplies.hidden=consumables.hidden;
  kit.hidden=p.choices.length===0;
  refresh();dialog.showModal();return true;
 }
 confirm.onclick=()=>{
  if(!session)return;refresh();if(confirm.disabled)return;
  if(commit(session.index,selection()))dialog.close();else refresh();
 };
 dialog.addEventListener('close',()=>{session=null;focus();});
 return {open};
}
