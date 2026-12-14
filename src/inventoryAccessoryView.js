import {visibleWeaponArtModel} from './equipmentMarkings.js';
import {isUnidentifiedSlot} from './accessoryLoadout.js';
import {equippedWeaponArt} from './weaponArt.js';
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

// The live inventory can refresh every frame. Reuse an image for the same URL,
// and ignore late events from a previously equipped item.
const slotArtwork=new WeakMap();
export function renderInventoryWeaponArt(card,slot){
 const icon=card.querySelector('.inventory-item-icon');if(!icon)return;
 const art=isUnidentifiedSlot(slot)&&!visibleWeaponArtModel(slot.weapon,slot.markingVisibility)?null:equippedWeaponArt(slot?.weapon,slot?.accessory);
 const url=art?.url??null,previous=slotArtwork.get(icon);
 if(previous?.url===url)return;
 previous?.image?.remove();
 icon.dataset.weaponArtState=url?'loading':'fallback';
 if(!url){slotArtwork.set(icon,{url,image:null});return;}
 const image=card.ownerDocument.createElement('img');
 image.className='inventory-weapon-art';image.alt='';image.hidden=true;
 image.width=art.width;image.height=art.height;image.decoding='async';
 const record={url,image};slotArtwork.set(icon,record);
 image.addEventListener('load',()=>{if(slotArtwork.get(icon)!==record)return;image.hidden=false;icon.dataset.weaponArtState='ready';},{once:true});
 image.addEventListener('error',()=>{if(slotArtwork.get(icon)!==record)return;image.hidden=true;icon.dataset.weaponArtState='fallback';},{once:true});
 icon.append(image);image.src=url;
}
