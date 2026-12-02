import {accessoryDefinition} from './accessoryCatalog.js';
import {weaponDefinition} from './loadout.js';

// These are illustrative family cards, not depictions of individual models.
// The catalog and simulation remain the authoritative source of game items.
export const DEFAULT_WEAPON_ART_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1';
const FAMILY_ART=Object.freeze({
 pistols:Object.freeze({file:'pistol.webp',label:'Pistolas',width:680,height:216}),
 smgs:Object.freeze({file:'smg.webp',label:'Subfusiles',width:658,height:216})
});
export function weaponArt(id,base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 const family=weaponDefinition(id)?.category;
 const asset=family&&Object.hasOwn(FAMILY_ART,family)?FAMILY_ART[family]:null;
 if(!asset||!base||base==='off')return null;
 return {family,label:asset.label,width:asset.width,height:asset.height,url:base.replace(/\/+$/,'')+'/'+asset.file};
}
// The existing crops depict fitted accessories. Never use them for base
// catalog items. The SMG crop has multiple attachments; quarantine it until
// an accurate variant is available. The pistol crop depicts a suppressor.
export function equippedWeaponArt(id,accessory=null,base=undefined){
 const art=weaponArt(id,base);
 return art?.family==='pistols'&&accessory==='suppressor'?art:null;
}
// Market and stock show an unconfigured item. Only the matching selected
// operative slot may supply its actual fitted accessory to the armory card.
export function armoryArtAccessory(id,slot,market=false){
 return !market&&weaponDefinition(id)&&slot?.weapon===id?accessoryDefinition(slot.accessory)?.id??null:null;
}
export function createWeaponArt(id,doc=globalThis.document,slotLabel='',accessory=null){
 const weapon=weaponDefinition(id);if(!weapon)return null;
 const art=equippedWeaponArt(id,accessory);
 const family=weapon.category==='pistols'?'Pistolas':'Subfusiles';
 const attachment=accessoryDefinition(accessory);
 if(!art){
  const card=doc.createElement('figure');card.className='weapon-family-art';card.dataset.artState='unillustrated';
  const viewport=doc.createElement('div');viewport.className='weapon-art-viewport';
  const label=doc.createElement('span');label.className='weapon-art-placeholder';label.textContent=family;viewport.append(label);
  const caption=doc.createElement('figcaption');caption.textContent=(slotLabel?slotLabel+' · ':'')+(attachment?attachment.name:'Arma base · accesorios por separado');
  card.append(viewport,caption);return card;
 }
 const card=doc.createElement('figure');card.className='weapon-family-art';card.dataset.artState='loading';
 const viewport=doc.createElement('div');viewport.className='weapon-art-viewport';
 const image=doc.createElement('img');image.alt='';image.decoding='async';image.loading='lazy';image.width=art.width;image.height=art.height;image.hidden=true;
 const fallback=doc.createElement('span');fallback.className='weapon-art-placeholder';fallback.setAttribute('aria-hidden','true');fallback.textContent=art.label;
 const caption=doc.createElement('figcaption');caption.textContent=(slotLabel?slotLabel+' · ':'')+'Arte de familia · Silenciador equipado';
 image.addEventListener('load',()=>{card.dataset.artState='ready';image.hidden=false;fallback.hidden=true;},{once:true});
 image.addEventListener('error',()=>{card.dataset.artState='fallback';image.hidden=true;fallback.hidden=false;},{once:true});
 // Reserve the same display area in all states. A hidden image cannot reliably
 // lazy-load, so request these small family assets eagerly when a card is built.
 image.loading='eager';viewport.append(image,fallback);card.append(viewport,caption);image.src=art.url;
 return card;
}
const briefingRows=new WeakMap();
export function renderBriefingWeaponArt(anchor,slots){
 const items=['primary','secondary'].map(key=>[slots?.[key]?.weapon??null,slots?.[key]?.accessory??null]);
 const signature=JSON.stringify(items),previous=briefingRows.get(anchor);
 if(previous?.signature===signature)return;
 previous?.row.remove();
 const doc=anchor.ownerDocument,row=doc.createElement('div');row.className='briefing-weapon-art';
 for(const [i,[id,accessory]] of items.entries()){const card=createWeaponArt(id,doc,i===0?'Principal':'Secundaria',accessory);if(card)row.append(card);}
 anchor.after(row);briefingRows.set(anchor,{signature,row});
}
