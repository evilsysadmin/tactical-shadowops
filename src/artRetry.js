import {assetUrl} from './assetUrl.js';
// A drawing or a typeface that fails to arrive is asked for again: one missed
// request must not leave a hole in the room until the next reload.
const WAITS=Object.freeze([600,2000,5000]);
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function retrying(load,waits=WAITS,wait=pause){
 for(let n=0;;n++){
  try{return await load(n);}catch(error){if(n>=waits.length)throw error;await wait(waits[n]);}
 }
}
export const attemptUrl=(url,n)=>n?url+(url.includes('?')?'&':'?')+'retry='+n:url;
const loadImage=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(url);img.onerror=()=>reject(new Error('image'));img.src=url;});
// Stylesheets read these pictures through a variable, so a later attempt can
// take the place of the one that failed.
export const ROOM_ART=Object.freeze({'--art-crate':'/art/depot/open-crate.webp','--art-counter':'/art/depot/counter.webp','--art-ammo-can':'/art/depot/ammo-can.webp','--art-ammo-box':'/art/depot/ammo-box.webp'});
// Each drawing is fetched once and every place that shows it paints those same
// bytes. On an uncached server a stylesheet or a second picture would ask again
// by itself, and that other request can fail on its own.
const kept=new Map();
export function keptArt(url,{get=(...args)=>fetch(...args),waits=WAITS,wait=pause}={}){
 if(!kept.has(url)){
  const load=retrying(async n=>{const response=await get(attemptUrl(n%2?url:assetUrl(url),n));if(!response.ok)throw new Error('image');return URL.createObjectURL(await response.blob());},waits,wait);
  kept.set(url,load);load.catch(()=>kept.delete(url));
 }
 return kept.get(url);
}
export function guardRoomArt(root=document.documentElement){
 for(const [name,url] of Object.entries(ROOM_ART))keptArt(url).then(loadImage).then(good=>root.style.setProperty(name,'url("'+good+'")')).catch(()=>{});
}
export function guardFonts(faces,doc=document){
 for(const [family,url] of Object.entries(faces))retrying(async n=>{
  if(!n){const found=await doc.fonts.load('16px "'+family+'"');if(!found.length)throw new Error('font');return;}
  doc.fonts.add(await new FontFace(family,'url("'+attemptUrl(url,n)+'")').load());
 }).catch(()=>{});
}
// For one picture element: the kept copy, or the plain address if that cannot
// be shown. `failed` runs only when both have failed.
export function pictureWithRetry(img,url,failed=()=>{}){
 let direct=false;const plain=()=>{if(direct){failed();return;}direct=true;img.src=url;};
 img.addEventListener('error',plain);keptArt(url).then(good=>{if(!direct)img.src=good;},plain);return img;
}
