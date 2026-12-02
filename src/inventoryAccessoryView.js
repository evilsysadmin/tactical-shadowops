import {weaponDefinition} from './loadout.js';
import {accessoryDefinition} from './accessoryCatalog.js';

// Only a real accessory assigned to an occupied slot counts as equipped.
// Merely owning an accessory does not imply it is mounted on either weapon.
export function inventoryAccessoryState(slot){
 if(!weaponDefinition(slot?.weapon))return {id:null,label:'',occupied:false};
 const accessory=accessoryDefinition(slot.accessory);
 return {id:accessory?.id??null,label:accessory?.name??'De serie',occupied:true};
}
export function renderInventoryAccessory(card,slot){
 const state=inventoryAccessoryState(slot);
 card.dataset.accessoryEquipped=String(!!state.id);
 const icon=card.querySelector('.inventory-item-icon');
 if(!icon)return;
 let label=icon.querySelector('.inventory-accessory-state');
 if(!label){
  label=card.ownerDocument.createElement('span');
  label.className='inventory-accessory-state';
  // The slot's accessible equipment name already includes the accessory.
  label.setAttribute('aria-hidden','true');
  icon.append(label);
 }
 if(label.textContent!==state.label)label.textContent=state.label;
 if(label.hidden===state.occupied)label.hidden=!state.occupied;
}
