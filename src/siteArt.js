import {assetUrl} from './assetUrl.js';
// A reconnaissance photo of every place the squad can be sent to.
export const SITE_PHOTOS=Object.freeze(['black-envelope','warehouse-v1','lab-v1','consulate-v1','hotel-v1','bank-v1','docks-v1','warehouse-expanded-v1','biker-club-v1','biker-den-v1','mall-v1','barracks-v1','villa-v1','desert-town-v1','mountain-fort-v1','sahel-mine-v1','radio-station-v1','rail-yard-v1','garage-v1','coast-road-v1','night-train-v1','smugglers-cove-v1','mountain-pass-v1','new-facility','new-dual-facility','new-warehouse','new-lab','new-datacenter']);
// Generated buildings share the photo of their family.
export function sitePhotoId(id){
 if(typeof id!=='string')return null;
 if(SITE_PHOTOS.includes(id))return id;
 const family=/^facility-v4-/.test(id)?'new-dual-facility':/^facility/.test(id)?'new-facility':/^warehouse/.test(id)?'new-warehouse':/^lab/.test(id)?'new-lab':/^datacenter/.test(id)?'new-datacenter':null;
 return family;
}
export function sitePhoto(id,doc=document){
 const name=sitePhotoId(id);if(!name)return null;
 const image=doc.createElement('img');image.className='site-photo';image.alt='';image.loading='lazy';image.decoding='async';image.width=480;image.height=328;
 image.src=assetUrl((import.meta.env?.BASE_URL||'/')+'art/sites/'+name+'.webp');image.onerror=()=>image.remove();return image;
}
export function mountSitePhotos(options){
 for(const button of options?.querySelectorAll('button')??[]){
  if(button.querySelector('.site-photo'))continue;
  const photo=sitePhoto(button.dataset.scenarioOption??button.id.replace(/^select-/,''),button.ownerDocument);if(photo)button.prepend(photo);
 }
}
