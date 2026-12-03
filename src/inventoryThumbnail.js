import {createWeaponArt,createAccessoryArt} from './weaponArt.js';
export function inventoryThumbnail(group,id,doc=globalThis.document,accessory=null,unidentified=false){
 const art=unidentified?null:group==='weapons'?createWeaponArt(id,doc,'',accessory,accessory?'equipped':'catalog'):createAccessoryArt(id,doc);
 const host=doc.createElement('span');host.className='loot-thumbnail';host.setAttribute('aria-hidden','true');
 if(art)host.append(art);
 else{const fallback=doc.createElement('span');fallback.className='loot-thumbnail-fallback';fallback.textContent=unidentified?'?':'◇';host.append(fallback);}
 return host;
}
