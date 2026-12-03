import {visibleWeaponMarking} from './equipmentMarkings.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {stowedEquipment} from './carriedLootUse.js';
import {salvageDisplayName} from './missionSalvage.js';
import {carriedLoot,looseCarriedLoot} from './carriedLoot.js';
import {carriedLoad} from './carriedLoad.js';
import {equipmentSlotLabel} from './accessoryLoadout.js';

// Native modal; no mutable inventory copies. Every selection is revalidated
// by the current simulation before it can commit.
export function createLootDialog(dialog,{getSim,commit,focus}){
 const choices=dialog.querySelector('[data-loot-choices]'),inventory=dialog.querySelector('[data-loot-inventory]'),status=dialog.querySelector('[data-loot-status]'),consumables=dialog.querySelector('[data-loot-consumables]'),confirm=dialog.querySelector('[data-loot-confirm]');
 let session=null;
 const doc=dialog.ownerDocument;
 const chosen=()=>[...choices.querySelectorAll('input:checked')].map(e=>e.value);
 const selection=()=>({guard:session.guard,ids:chosen()});
 function refresh(){
  if(!session)return;
  const sim=getSim(),a=sim.state.agents[session.index];
  const p=sim===session.sim&&a?sim.previewSearch(session.index,selection()):null;
  const valid=p?.guard===session.guard&&p.ok;
  confirm.disabled=!valid;
  const load=p?.load;
  status.textContent=p?.guard!==session.guard?'El inventario ha cambiado. Cierra y vuelve a abrir.':chosen().length===0?'Selecciona al menos un objeto.':p.ok?'Carga al recoger: '+(load.current+load.added)+'/'+load.capacity+' u'+(p.ap?' · '+p.ap+' AP':''):p.reason==='capacity'?'Capacidad insuficiente para la selección.':'Acción no disponible: vuelve a comprobar el inventario.';
 }
 function open(index,guard=undefined){
  if(dialog.open)return false;
  const sim=getSim(),p=sim.previewSearch(index,guard===undefined?null:{guard}),a=sim.state.agents[index];
  if(!p?.canSelect||!a)return false;
  session={sim,index,guard:p.guard};
  dialog.querySelector('[data-loot-carrier]').textContent=a.name;
  choices.replaceChildren(...p.choices.map(o=>{
   const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span'),load=doc.createElement('small');
   input.type='checkbox';input.value=o.uid;input.checked=p.ok;input.addEventListener('change',refresh);
   name.textContent=o.name;load.textContent=o.load+' u';label.append(input,inventoryThumbnail(o.group,o.artId,doc,null,o.group==='weapons'&&!o.artId),name,load);return label;
  }));
  const items=carriedLoot(sim.state,a),load=carriedLoad(a,items);
  const lines=[
   ...Object.values(a.loadout.slots).filter(s=>s.weapon).map(s=>({group:'weapons',id:s.weapon,accessory:s.accessory,unknown:!!s.lootWeapon&&!visibleWeaponMarking(s.weapon),text:(s.lootWeapon?salvageDisplayName('weapons',s.weapon):equipmentSlotLabel(s))+' · Equipado'})),
   ...stowedEquipment(a).filter(s=>s.id).map(s=>({group:'weapons',id:s.id,accessory:s.accessory,text:s.name+' · Equipo propio guardado'})),
   ...looseCarriedLoot(sim.state,a).map(o=>({group:o.group,id:o.id,unknown:o.group==='weapons'&&!visibleWeaponMarking(o.id),text:salvageDisplayName(o.group,o.id)+' × '+o.quantity+' · Recuperado'})),
   {text:'Carga actual: '+load.total+'/'+load.capacity+' u'}
  ];
  inventory.replaceChildren(...lines.map(item=>{const li=doc.createElement('li'),text=doc.createElement('span');text.textContent=item.text;if(item.group)li.append(inventoryThumbnail(item.group,item.id,doc,item.accessory,item.unknown));li.append(text);return li;}));
  consumables.textContent=[p.rounds>0?p.rounds+' unidades de reserva':'',p.keycard?'Tarjeta de acceso':'',p.medkit?'Botiquín':''].filter(Boolean).join(' · ');
  consumables.hidden=!consumables.textContent;
  if(!consumables.hidden)consumables.textContent='También se recoge automáticamente: '+consumables.textContent+'.';
  refresh();dialog.showModal();return true;
 }
 confirm.onclick=()=>{
  if(!session)return;refresh();if(confirm.disabled)return;
  if(commit(session.index,selection()))dialog.close();else refresh();
 };
 dialog.addEventListener('close',()=>{session=null;focus();});
 return {open};
}
