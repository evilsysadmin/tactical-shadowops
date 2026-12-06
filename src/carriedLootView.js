import {salvageDisplayName} from './missionSalvage.js';
import {unanalysedWeaponLabel,visibleWeaponArtModel} from './equipmentMarkings.js';
import {inventoryThumbnail} from './inventoryThumbnail.js';
import {stowedEquipment} from './carriedLootUse.js';
import {carriedLoad} from './carriedLoad.js';
import {carriedLoot,looseCarriedLoot} from './carriedLoot.js';
export {carriedLoot} from './carriedLoot.js';
const stamps=new WeakMap();
const reasonText=reason=>({occupied:'La ranura ya tiene un accesorio',budget:'AP insuficientes',pause:'Pausa para actuar',phase:'Espera tu turno',reserved:'Acción reservada',inactive:'Operación no activa','not-owned':'No queda ningún ejemplar libre',slot:'Ranura incompatible','already-loot':'Ya contiene equipo recuperado','loot-accessory':'Contiene un accesorio recuperado',equipped:'Ya equipado','one-pistol':'Límite de una pistola','empty-slot':'Ranura vacía',busy:'Operativo ocupado'}[reason]||'Acción no disponible');

// Read-only projection of the same recovered objects used by mission settlement.
// Do not create a second independently mutable stock ledger.
export function renderCarriedLoot(section,state,agent,options={}){
 if(!section)return;
 const stored=stowedEquipment(agent),restorePlans=stored.map(s=>options.previewRestore?.(s.key)),items=looseCarriedLoot(state,agent),load=carriedLoad(agent,carriedLoot(state,agent)),plans=items.map(item=>['primary','secondary'].map(key=>({key,plan:item.group==='accessories'?options.preview?.(item.id,key):options.previewWeapon?.(item.id,key)}))),stamp=JSON.stringify([stored,restorePlans.map(p=>p&&[p.ok,p.reason,p.ap]),load,items,plans.map(list=>list.map(({key,plan:p})=>[key,p?.ok,p?.reason,p?.ap]))]);
 if(stamps.get(section)===stamp)return;
 const list=section.querySelector('[data-carried-loot-list]');
 if(!list)return;
 stamps.set(section,stamp);list.replaceChildren();
 const summary=document.createElement('p');summary.className='briefing-note';summary.dataset.carriedLoad='true';summary.textContent='Fuerza '+load.strength+' · Carga '+load.total+'/'+load.capacity+' u'+(load.overloaded?' · Sobrecarga':'');
 summary.title='Unidades abstractas de juego: equipo y botiquines. El material que supere la capacidad no se puede recoger. Sin penalización de movimiento todavía.';
 const meter=document.createElement('meter');meter.min=0;meter.max=Math.max(load.capacity,load.total,1);meter.value=load.total;meter.setAttribute('aria-label','Carga contabilizada');meter.style.width='100%';
 list.append(summary,meter);
 for(const [i,item] of stored.entries()){
  const row=document.createElement('div');row.className='inventory-consumable';row.dataset.stowedEquipment=item.key;
  if(item.id)row.append(inventoryThumbnail('weapons',item.id,document,item.accessory,!!item.unidentified&&!visibleWeaponArtModel(item.id,item.markingVisibility)));else{const icon=document.createElement('span');icon.className='loot-thumbnail';icon.textContent='↩';row.append(icon);}
  const info=document.createElement('div');info.className='inventory-slot-info';const name=document.createElement('strong'),detail=document.createElement('small');name.textContent=item.name;detail.textContent=item.id?'Equipo propio guardado · No es botín':'Devolver el objeto equipado al inventario';info.append(name,detail);row.append(info);
  const plan=restorePlans[i];if(plan){const button=document.createElement('button');button.type='button';button.dataset.restoreStowed=item.key;button.textContent=(item.id?'Reequipar':'Guardar')+(plan.ap?' · '+plan.ap+' AP':'');button.disabled=!plan.ok;button.title=plan.ok?'Recuperar el equipo original':({budget:'AP insuficientes',phase:'Espera tu turno',pause:'Pausa para actuar',busy:'Operativo ocupado'}[plan.reason]||'Acción no disponible');button.onclick=()=>options.restore?.(item.key);row.append(button);if(!plan.ok)detail.textContent+=' · '+reasonText(plan.reason);}
  list.append(row);
 }
 if(!items.length){const empty=document.createElement('small');empty.textContent='Sin material recuperado suelto';list.append(empty);return;}
 for(const [index,item] of items.entries()){
  const row=document.createElement('div');row.className='inventory-consumable';row.dataset.lootItem=item.id;row.append(inventoryThumbnail(item.group,item.id,document,null,item.group==='weapons'&&!visibleWeaponArtModel(item.id,item.markingVisibility)));
  const info=document.createElement('div');info.className='inventory-slot-info';
  const name=document.createElement('strong');name.textContent=(item.group==='weapons'?unanalysedWeaponLabel(item.id,item.markingVisibility):salvageDisplayName(item.group,item.id))+' × '+item.quantity;
  const detail=document.createElement('small');detail.textContent=item.group==='weapons'?'Estado desconocido · Pendiente de extracción':'Pendiente de extracción';
  info.append(name,detail);row.append(info);
  const available=plans[index].filter(({plan})=>plan),actions=document.createElement('div');actions.className='loot-equip-actions';
  for(const {key,plan} of available){
   const button=document.createElement('button');button.type='button';button.textContent=(key==='primary'?'Principal':'Secundaria')+(plan.ap?' · '+plan.ap+' AP':'');
   if(item.group==='weapons')button.dataset.useLootWeapon=item.id;else button.dataset.useLootAccessory=item.id;
   button.dataset.equipDestination=key;button.disabled=!plan.ok;button.title=plan.ok?'Equipar en '+key:reasonText(plan.reason);
   button.onclick=()=>item.group==='weapons'?options.useWeapon?.(item.id,key):options.use?.(item.id,key);
   actions.append(button);
  }
  if(available.length){row.append(actions);if(!available.some(({plan})=>plan.ok))detail.textContent+=' · '+[...new Set(available.map(({plan})=>reasonText(plan.reason)))].join(' / ');}

  list.append(row);
 }
}
