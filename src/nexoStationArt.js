// Approved, versioned room artwork; native service navigation remains
// authoritative whenever artwork is disabled or fails to load.
export const DEFAULT_NEXO_STATION_ART='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1/nexo-stations-v1.webp';
export function nexoStationArtUrl(value=import.meta.env?.VITE_NEXO_STATION_ART_URL){
 const source=value===undefined||(typeof value==='string'&&!value.trim())?DEFAULT_NEXO_STATION_ART:value;
 if(typeof source!=='string')return null;
 try{const url=new URL(source);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
// A 4:3 room is used because the contact column is narrow, even on desktop.
// Four furniture zones occupy its quadrants. Never stretch an unrelated image.
export function nexoStationArtFits(width,height){
 return Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0&&Math.abs(width/height-4/3)<=.02;
}
export function mountNexoStationArt(nav,url=nexoStationArtUrl(),doc=nav.ownerDocument){
 nav.dataset.nexoStationArt='fallback';
 if(!url)return null;
 const image=doc.createElement('img');image.className='nexo-station-panorama';image.alt='';image.hidden=true;
 image.setAttribute('aria-hidden','true');image.decoding='async';
 const fail=()=>{if(image.parentNode!==nav)return;image.hidden=true;nav.dataset.nexoStationArt='fallback';};
 image.addEventListener('load',()=>{
  if(image.parentNode!==nav)return;
  if(!nexoStationArtFits(image.naturalWidth,image.naturalHeight)){fail();return;}
  image.hidden=false;nav.dataset.nexoStationArt='ready';
 },{once:true});
 image.addEventListener('error',fail,{once:true});
 nav.prepend(image);image.src=url;return image;
}
