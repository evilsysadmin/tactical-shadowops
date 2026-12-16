// Optional approved room artwork. Until an actual asset is published, the
// existing accessible service navigation is the authoritative fallback.
export function nexoStationArtUrl(value=import.meta.env?.VITE_NEXO_STATION_ART_URL){
 if(typeof value!=='string'||!value.trim())return null;
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;}catch{return null;}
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
 const fail=()=>{image.hidden=true;nav.dataset.nexoStationArt='fallback';};
 image.addEventListener('load',()=>{
  if(!nexoStationArtFits(image.naturalWidth,image.naturalHeight)){fail();return;}
  image.hidden=false;nav.dataset.nexoStationArt='ready';
 },{once:true});
 image.addEventListener('error',fail,{once:true});
 nav.prepend(image);image.src=url;return image;
}
