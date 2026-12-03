import {salvageDefinition} from './missionSalvage.js';

// Present the current simulation plan, never mutate the inventory from the DOM.
export function renderTransferControls(section,{recipient,preview,transfer}){
 if(!section)return;
 for(const row of section.querySelectorAll('[data-loot-item]')){
  const id=row.dataset.lootItem,group=salvageDefinition('weapons',id)?'weapons':'accessories';
  let actions=row.querySelector('.loot-row-actions');
  if(!actions){actions=section.ownerDocument.createElement('div');actions.className='loot-row-actions';row.append(actions);}
  for(const control of row.querySelectorAll(':scope > button, :scope > .loot-equip-actions'))actions.append(control);
  let button=actions.querySelector('[data-transfer-loot]');
  if(!recipient){button?.remove();continue;}
  if(!button){button=section.ownerDocument.createElement('button');button.type='button';button.dataset.transferLoot=id;actions.append(button);}
  const plan=preview(group,id);
  const label='Dar a '+recipient.name+(plan?.ap?' · '+plan.ap+' AP':'');
  if(button.textContent!==label)button.textContent=label;
  button.disabled=!plan?.ok;
  button.title=plan?.ok?'Entregar una unidad al inventario de '+recipient.name:({capacity:'Capacidad insuficiente del destinatario',distance:'Acerca ambos operativos',busy:'Operativo ocupado',budget:'AP insuficientes',phase:'Espera tu turno',pause:'Pausa para actuar','not-owned':'No queda ninguna unidad libre',inactive:'Operativo no disponible'}[plan?.reason]||'Intercambio no disponible');
  button.onclick=()=>transfer(group,id);
 }
}
