import {assetUrl} from './assetUrl.js';
// Fixed client identities, independent of wallet or contract history.
export const CLIENT_ART_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/clients/v1/';
const names=Object.freeze({Rook:'rook',Mantis:'mantis',Iris:'iris',Cipher:'cipher',Ferran:'ferran'});
const LOCAL=Object.freeze(['Ferran','Rook']);
export function clientPortraitUrl(client){
 if(LOCAL.includes(client))return assetUrl((import.meta.env?.BASE_URL??'/')+'art/clients/'+names[client]+'-portrait.webp');
 return Object.hasOwn(names,client)?CLIENT_ART_BASE+names[client]+'-portrait.webp':null;
}
export function createClientPortrait(client,doc=document){
 const frame=doc.createElement('span');frame.className='hub-client-mark client-portrait';
 frame.setAttribute('aria-hidden','true');frame.dataset.client=Object.hasOwn(names,client)?names[client]:'unknown';
 const fallback=doc.createElement('span');fallback.textContent=Object.hasOwn(names,client)?client[0]:'?';frame.append(fallback);
 frame.dataset.artState='fallback';
 const url=clientPortraitUrl(client);if(!url)return frame;
 const img=doc.createElement('img');img.alt='';img.decoding='async';img.loading='eager';img.width=384;img.height=384;img.hidden=true;
 img.onload=()=>{img.onload=img.onerror=null;img.hidden=false;fallback.hidden=true;frame.dataset.artState='ready';};
 img.onerror=()=>{img.onload=img.onerror=null;img.remove();frame.dataset.artState='fallback';};
 frame.dataset.artState='loading';frame.append(img);img.src=url;
 return frame;
}
