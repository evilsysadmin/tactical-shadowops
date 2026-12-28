import {applyWeaponTraits} from './weaponTraits.js';
import {weaponDefinition} from './loadout.js';
import {accessorySlotStats,isUnidentifiedSlot} from './accessoryLoadout.js';

// Display the simulation's fictional equipment values, not real specifications.
// Compare each equipped slot with its own unconfigured catalog entry.
export function inventorySlotStats(slot){
 if(isUnidentifiedSlot(slot))return [];
 // Accessory and the deployed unit's own traits, as activeWeapon applies them.
 const base=weaponDefinition(slot?.weapon),fitted=accessorySlotStats(slot),actual=fitted&&!slot.lootWeapon?applyWeaponTraits(fitted,slot.traits):fitted;
 if(!base||!actual)return [];
 return [['Daño base','damage',''],['Alcance óptimo','range',' cas.'],['Capacidad','capacity','']].map(([label,key,unit])=>{
  const value=Number(actual[key].toFixed(2)),delta=Number((actual[key]-base[key]).toFixed(2));
  return {label,value,delta,unit};
 });
}
const panels=new WeakMap();
export function renderInventorySlotStats(card,slot){
 const info=card.querySelector('.inventory-slot-info');if(!info)return;
 const rows=inventorySlotStats(slot),stamp=JSON.stringify(rows);
 let panel=panels.get(info);
 if(!panel){const node=card.ownerDocument.createElement('div');node.className='inventory-slot-stats';node.setAttribute('aria-label','Estadísticas de juego del equipo');info.append(node);panel={node,stamp:null};panels.set(info,panel);}
 if(panel.stamp===stamp)return;
 panel.stamp=stamp;panel.node.hidden=!rows.length;
 panel.node.replaceChildren(...rows.map(({label,value,delta,unit})=>{
  const row=card.ownerDocument.createElement('small');row.className='inventory-slot-stat';
  const name=card.ownerDocument.createElement('span');name.textContent=label;
  const number=card.ownerDocument.createElement('b');number.textContent=value+unit+(delta?' ('+(delta>0?'+':'')+delta+unit+')':'');
  if(delta)number.dataset.delta=delta>0?'up':'down';
  row.append(name,number);return row;
 }));
}
