import {salvageDefinition} from './missionSalvage.js';
const stamps=new WeakMap();
// Read-only projection of the same recovered objects used by mission settlement.
// Do not create a second independently mutable stock ledger.
export function carriedLoot(state,agent){
 const identity=agent?.serviceId??agent?.name;
 if(!identity)return [];
 const totals=new Map();
 for(const guard of state?.guards??[]){
  if(guard.hp!==0||!guard.searched||!guard.salvageRecovered||guard.recoveredBy!==identity||!Array.isArray(guard.recoveredEquipment))continue;
  for(const entry of guard.recoveredEquipment){
   const def=salvageDefinition(entry?.group,entry?.id);
   if(!def||!Number.isSafeInteger(entry.quantity)||entry.quantity<=0)continue;
   const key=entry.group+':'+entry.id,previous=totals.get(key);
   totals.set(key,{group:entry.group,id:entry.id,name:def.name,quantity:(previous?.quantity??0)+entry.quantity});
  }
 }
 return [...totals.values()];
}
export function renderCarriedLoot(section,state,agent){
 if(!section)return;
 const items=carriedLoot(state,agent),stamp=JSON.stringify(items);
 if(stamps.get(section)===stamp)return;
 const list=section.querySelector('[data-carried-loot-list]');
 if(!list)return;
 stamps.set(section,stamp);list.replaceChildren();
 if(!items.length){const empty=document.createElement('small');empty.textContent='Sin material recuperado';list.append(empty);return;}
 for(const item of items){
  const row=document.createElement('div');row.className='inventory-consumable';row.dataset.lootItem=item.id;
  const info=document.createElement('div');info.className='inventory-slot-info';
  const name=document.createElement('strong');name.textContent=item.name+' × '+item.quantity;
  const detail=document.createElement('small');detail.textContent=item.group==='weapons'?'Estado desconocido · Pendiente de extracción':'Pendiente de extracción';
  info.append(name,detail);row.append(info);list.append(row);
 }
}
