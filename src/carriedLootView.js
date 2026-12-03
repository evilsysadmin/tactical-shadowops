import {salvageDisplayName} from './missionSalvage.js';
import {carriedLoad} from './carriedLoad.js';
import {carriedLoot} from './carriedLoot.js';
export {carriedLoot} from './carriedLoot.js';
const stamps=new WeakMap();
// Read-only projection of the same recovered objects used by mission settlement.
// Do not create a second independently mutable stock ledger.
export function renderCarriedLoot(section,state,agent,options={}){
 if(!section)return;
 const items=carriedLoot(state,agent),load=carriedLoad(agent,items),plans=items.map(item=>item.group==='accessories'?options.preview?.(item.id):item.group==='weapons'?options.previewWeapon?.(item.id):null),stamp=JSON.stringify([load,items,plans.map(p=>p&&[p.ok,p.reason,p.ap])]);
 if(stamps.get(section)===stamp)return;
 const list=section.querySelector('[data-carried-loot-list]');
 if(!list)return;
 stamps.set(section,stamp);list.replaceChildren();
 const summary=document.createElement('p');summary.className='briefing-note';summary.dataset.carriedLoad='true';summary.textContent='Fuerza '+load.strength+' · Carga '+load.total+'/'+load.capacity+' u'+(load.overloaded?' · Sobrecarga':'');
 summary.title='Unidades abstractas de juego: equipo y botiquines. El material que supere la capacidad no se puede recoger. Sin penalización de movimiento todavía.';
 const meter=document.createElement('meter');meter.min=0;meter.max=Math.max(load.capacity,load.total,1);meter.value=load.total;meter.setAttribute('aria-label','Carga contabilizada');meter.style.width='100%';
 list.append(summary,meter);
 if(!items.length){const empty=document.createElement('small');empty.textContent='Sin material recuperado';list.append(empty);return;}
 for(const [index,item] of items.entries()){
  const row=document.createElement('div');row.className='inventory-consumable';row.dataset.lootItem=item.id;
  const info=document.createElement('div');info.className='inventory-slot-info';
  const name=document.createElement('strong');name.textContent=salvageDisplayName(item.group,item.id)+' × '+item.quantity;
  const detail=document.createElement('small');detail.textContent=item.group==='weapons'?'Estado desconocido · Pendiente de extracción':'Pendiente de extracción';
  info.append(name,detail);row.append(info);
  const plan=plans[index];if(plan){const button=document.createElement('button');button.type='button';button.textContent='Equipar'+(plan.ap?' · '+plan.ap+' AP':'');if(item.group==='weapons')button.dataset.useLootWeapon=item.id;else button.dataset.useLootAccessory=item.id;button.disabled=!plan.ok;button.title=({occupied:'La ranura activa ya tiene un accesorio',budget:'AP insuficientes',pause:'Pausa para actuar',phase:'Espera tu turno',reserved:'Acción reservada',inactive:'Operación no activa','not-owned':'No queda ningún ejemplar libre',slot:'Arma incompatible con la ranura activa','already-loot':'La ranura ya contiene un arma recuperada','loot-accessory':'La ranura contiene un accesorio recuperado',equipped:'Ya usas este modelo','one-pistol':'No se permiten dos pistolas',busy:'Operativo ocupado'}[plan.reason]||'Usar material recuperado');button.onclick=()=>item.group==='weapons'?options.useWeapon?.(item.id):options.use?.(item.id);row.append(button);}
  list.append(row);
 }
}
