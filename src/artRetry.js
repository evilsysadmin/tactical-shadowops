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
export function guardRoomArt(root=document.documentElement){
 for(const [name,url] of Object.entries(ROOM_ART))retrying(async n=>{const good=await loadImage(attemptUrl(url,n));if(n)root.style.setProperty(name,'url("'+good+'")');}).catch(()=>{});
}
export function guardFonts(faces,doc=document){
 for(const [family,url] of Object.entries(faces))retrying(async n=>{
  if(!n){const found=await doc.fonts.load('16px "'+family+'"');if(!found.length)throw new Error('font');return;}
  doc.fonts.add(await new FontFace(family,'url("'+attemptUrl(url,n)+'")').load());
 }).catch(()=>{});
}
// For one picture element: `failed` runs only when every attempt has failed.
export function pictureWithRetry(img,url,failed=()=>{},waits=WAITS){
 let n=0;img.addEventListener('error',()=>{if(n>=waits.length){failed();return;}setTimeout(()=>{img.src=attemptUrl(url,++n);},waits[n]);});
 img.src=url;return img;
}
