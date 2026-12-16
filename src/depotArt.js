// Canonical versioned panorama; the local SVG remains available offline.
export const DEFAULT_DEPOT_ART_URL='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/armory/v1/armory-panorama-v1.webp';
export function depotArtUrl(value=import.meta.env?.VITE_DEPOT_ROOM_ART_URL??DEFAULT_DEPOT_ART_URL){
 if(typeof value!=='string'||!value.trim())return null;
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
// Hotspots are positioned against the 1200:480 scene. Reject incompatible crops.
export function depotArtFits(width,height){
 return Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0&&Math.abs(width/height-2.5)<=0.025;
}
export function mountDepotArt(room,url=depotArtUrl(),doc=room.ownerDocument){
 room.dataset.depotArt='fallback';
 if(!url)return null;
 const image=doc.createElement('img');image.className='depot-panorama';image.alt='';image.hidden=true;
 image.setAttribute('aria-hidden','true');image.decoding='async';
 const fail=()=>{image.hidden=true;room.dataset.depotArt='fallback';};
 image.addEventListener('load',()=>{
  if(!depotArtFits(image.naturalWidth,image.naturalHeight)){fail();return;}
  image.hidden=false;room.dataset.depotArt='premium';
 },{once:true});
 image.addEventListener('error',fail,{once:true});
 room.append(image);image.src=url;return image;
}
