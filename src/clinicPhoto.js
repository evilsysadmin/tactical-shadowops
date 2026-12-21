// The infirmary dialog shows the infirmary corner of the hideout panorama the
// player has just walked through, instead of a flat drawing. Fractions of the
// crew panorama (hideout-crew.webp); the SVG stays as the fallback.
export const CLINIC_PHOTO_CROP=Object.freeze({left:.47,top:.12,width:.27,height:.38});
export function clinicPhotoStyle(crop=CLINIC_PHOTO_CROP){
 const pct=v=>+(v*100).toFixed(2)+'%';
 return {size:pct(1/crop.width)+' auto',position:pct(crop.left/(1-crop.width))+' '+pct(crop.top/(1-crop.height))};
}
export function showClinicPhoto(figure,url,crop=CLINIC_PHOTO_CROP){
 if(!figure||!url)return false;
 const {size,position}=clinicPhotoStyle(crop);
 figure.style.setProperty('--clinic-photo','url("'+url+'")');
 figure.style.setProperty('--clinic-photo-size',size);
 figure.style.setProperty('--clinic-photo-position',position);
 figure.dataset.photo='ready';return true;
}
