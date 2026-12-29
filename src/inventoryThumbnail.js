import {assetUrl} from './assetUrl.js';
import {createWeaponArt,createAccessoryArt,mountMedkitArt} from './weaponArt.js';
export function inventoryThumbnail(group,id,doc=globalThis.document,accessory=null,unidentified=false){
 if(group==='consumables'){
  const host=doc.createElement('span');host.className='loot-thumbnail';host.setAttribute('aria-hidden','true');
  const shapes={
   medkit:'<rect x="6" y="14" width="36" height="27" rx="5"/><path d="M17 14V8h14v6M24 21v13M17.5 27.5h13"/>',
   jammer:'<rect x="14" y="13" width="20" height="29" rx="3"/><path d="M18 13V5M20 20h8M20 25h8"/><circle cx="24" cy="33" r="3"/>',
   smoke:'<rect x="15" y="13" width="18" height="29" rx="5"/><path d="M19 13V7h10v6M29 7h8M16 23h16M16 32h16"/>',
   lure:'<rect x="10" y="12" width="28" height="26" rx="5"/><circle cx="24" cy="25" r="5"/><path d="M5 18l-3 7 3 7M43 18l3 7-3 7"/>'
  };
  host.innerHTML='<svg viewBox="0 0 48 48" width="32" height="32" fill="#26352f" stroke="#c5d0b1" stroke-width="2.4" stroke-linejoin="round">'+(Object.hasOwn(shapes,id)?shapes[id]:'')+'</svg>';
  if(id==='medkit')mountMedkitArt(host);
  // Painted like in the warehouse; the drawing stays if the picture does not load.
  if(id==='smoke'||id==='lure'){const img=doc.createElement('img');img.alt='';img.hidden=true;img.addEventListener?.('load',()=>{img.hidden=false;host.querySelector?.('svg')?.remove();},{once:true});img.src=assetUrl((import.meta.env?.BASE_URL||'/')+'art/gear/'+id+'.webp');host.append(img);}
  return host;
 }
 const art=unidentified?null:group==='weapons'?createWeaponArt(id,doc,'',accessory,accessory?'equipped':'catalog'):createAccessoryArt(id,doc);
 const host=doc.createElement('span');host.className='loot-thumbnail';host.setAttribute('aria-hidden','true');
 if(art)host.append(art);
 else{const fallback=doc.createElement('span');fallback.className='loot-thumbnail-fallback';fallback.textContent=unidentified?'?':'◇';host.append(fallback);}
 return host;
}
