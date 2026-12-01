import {weaponDefinition} from './loadout.js';

// These are illustrative family cards, not depictions of individual models.
// The catalog and simulation remain the authoritative source of game items.
export const DEFAULT_WEAPON_ART_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1';
const FAMILY_ART=Object.freeze({
 pistols:Object.freeze({file:'pistol.webp',label:'Pistolas'}),
 smgs:Object.freeze({file:'smg.webp',label:'Subfusiles'})
});
export function weaponArt(id,base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 const family=weaponDefinition(id)?.category;
 const asset=family&&Object.hasOwn(FAMILY_ART,family)?FAMILY_ART[family]:null;
 if(!asset||!base||base==='off')return null;
 return {family,label:asset.label,url:base.replace(/\/+$/,'')+'/'+asset.file};
}
export function createWeaponArt(id,doc=globalThis.document){
 const art=weaponArt(id);if(!art)return null;
 const card=doc.createElement('figure');card.className='weapon-family-art';card.hidden=true;
 const image=doc.createElement('img');image.alt='';image.decoding='async';image.loading='lazy';
 const caption=doc.createElement('figcaption');caption.textContent='Arte de familia · '+art.label;
 image.addEventListener('load',()=>{card.hidden=false;},{once:true});
 image.addEventListener('error',()=>{card.hidden=true;},{once:true});
 card.append(image,caption);image.src=art.url;
 // Keep the text UI intact during loading, on CDN failure or when disabled.
 // Hidden figures would prevent lazy loading, so these small cached images
 // are requested eagerly only when their parent view builds a card.
 image.loading='eager';
 return card;
}
const briefingRows=new WeakMap();
export function renderBriefingWeaponArt(anchor,slots){
 const ids=['primary','secondary'].map(key=>slots?.[key]?.weapon??null);
 const signature=JSON.stringify(ids),previous=briefingRows.get(anchor);
 if(previous?.signature===signature)return;
 previous?.row.remove();
 const doc=anchor.ownerDocument,row=doc.createElement('div');row.className='briefing-weapon-art';
 for(const id of ids){const card=createWeaponArt(id,doc);if(card)row.append(card);}
 anchor.after(row);briefingRows.set(anchor,{signature,row});
}
