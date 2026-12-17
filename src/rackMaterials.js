// Authored cosmetic surfaces, separate from the room and individual item art.
// Keep procedural CSS authoritative until every versioned image is ready.
const ROOT='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/armory/rack-materials/v1/';
export const RACK_MATERIAL_URLS=Object.freeze({
 steel:ROOT+'rack-steel-v1.webp',pegboard:ROOT+'rack-pegboard-v1.webp',
 hook:ROOT+'rack-hook-v1.webp',plaque:ROOT+'rack-plaque-v1.webp'
});
const RATIOS={steel:1,pegboard:1,hook:80/219,plaque:320/158};
export function rackMaterialFits(key,width,height){
 return Object.hasOwn(RATIOS,key)&&Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0&&Math.abs(width/height-RATIOS[key])<.025;
}
export function mountRackMaterials(room,reserve,urls=RACK_MATERIAL_URLS,doc=room.ownerDocument){
 const targets=[room,reserve],keys=Object.keys(RACK_MATERIAL_URLS);
 for(const target of targets)target.dataset.rackMaterials='fallback';
 if(!urls)return [];
 let remaining=keys.length,failed=false;
 const images=[];
 for(const key of keys){
  let url;
  try{url=new URL(urls[key]);if(url.protocol!=='https:'||url.username||url.password)return [];}catch{return [];}
  images.push([key,url.href,doc.createElement('img')]);
 }
 for(const [key,url,image] of images){
  image.decoding='async';
  image.addEventListener('error',()=>{failed=true;},{once:true});
  image.addEventListener('load',()=>{
   if(!rackMaterialFits(key,image.naturalWidth,image.naturalHeight)){failed=true;return;}
   if(--remaining!==0||failed)return;
   for(const target of targets){
    for(const [name,source] of images)target.style.setProperty('--rack-material-'+name,'url('+JSON.stringify(source)+')');
    target.dataset.rackMaterials='ready';
   }
  },{once:true});
  image.src=url;
 }
 return images.map(([, ,image])=>image);
}
