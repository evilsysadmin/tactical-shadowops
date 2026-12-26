import {weaponPatina,weaponServicePatina,weaponPatinaLabel} from './weaponPatinaProfile.js';
import {individualWeaponSprite} from './individualWeaponArt.js';
export {weaponPatina,weaponServicePatina,weaponPatinaLabel} from './weaponPatinaProfile.js';
const FAMILY_BASE=Object.freeze({pistols:new URL('./rack-pistol.svg',import.meta.url).href,smgs:new URL('./rack-smg.svg',import.meta.url).href,shotguns:new URL('./rack-shotgun.svg',import.meta.url).href,rifles:new URL('./rack-rifle.svg',import.meta.url).href});
// Overlay is authored against the exact existing family fallback viewBox.
// Never use guessed coordinates on model cutouts or unidentified silhouettes.
export function weaponPatinaSvg(family,serial,uses=0){
 const p=weaponPatina(serial);
 if(!p||!Object.hasOwn(FAMILY_BASE,family))return null;
 const grips=family==='pistols'?['M32 29L52 33 44 55 27 53Z']:family==='smgs'?['M24 30L38 32 33 48H21Z']:family==='rifles'?['M33 25L3 27 4 41 33 33Z']:['M30 24L20 27 3 34 4 48 24 39 34 35Z'];
 const start=family==='pistols'?39:40,top=family==='pistols'?15:family==='smgs'?12:23;
 const scars=weaponServicePatina(serial,uses);
 const historical=scars.map(s=>'<path d="M'+(start+s.x)+' '+(top+s.y)+'l'+s.length+' '+s.slant+'" stroke="#d5c9ad" stroke-width=".65" opacity=".68"/>').join('');
 const marks=p.scratches.map(s=>'<path d="M'+(start+s.x)+' '+(top+s.y)+'l'+s.length+' '+s.slant+'" stroke="#c1bba4" stroke-width=".8" opacity=".8"/>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><g stroke-linecap="round">'+grips.map(d=>'<path d="'+d+'" fill="'+p.gripColor+'" opacity=".65" stroke="#1b211a" stroke-width=".5"/>').join('')+marks+historical+'</g></svg>';
}
// Shared visual contract: one combined model sprite or the original family
// base and overlay. Callers must supply only an already-visible model.
export function weaponAppearancePreview(model,family,seed,uses=0){
 if(!Object.hasOwn(FAMILY_BASE,family)||!weaponPatina(seed))return null;
 const pilot=individualWeaponSprite(model,seed,uses);
 const overlay=weaponPatinaSvg(family,seed,uses);
 if(pilot)return {kind:'model',base:null,overlay:pilot.svg,label:pilot.label,fallback:{kind:'family',base:FAMILY_BASE[family],overlay,label:pilot.label}};
 return overlay?{kind:'family',base:FAMILY_BASE[family],overlay,label:weaponPatinaLabel(seed,uses)}:null;
}
// The non-rack previews share image mounting and failure recovery too.
export function mountWeaponAppearanceImages(host,visual,{baseClass='',overlayClass=''}={}){
 if(!visual)return;
 const doc=host.ownerDocument;
 host.dataset.appearanceKind=visual.kind;
 const append=(src,className)=>{
  const image=doc.createElement('img');image.alt='';if(className)image.className=className;
  host.append(image);image.src=src;return image;
 };
 if(visual.base)append(visual.base,baseClass);
 const image=append('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(visual.overlay),overlayClass);
 if(visual.fallback)image.addEventListener('error',()=>{
  if(image.parentNode!==host)return;
  image.remove();mountWeaponAppearanceImages(host,visual.fallback,{baseClass,overlayClass});
 },{once:true});
}
export function mountWeaponPatina(sprite,family,serial,uses=0){
 const svg=weaponPatinaSvg(family,serial,uses);
 if(!svg)return;
 const image=sprite.ownerDocument.createElement('img');image.className='depot-patina-overlay';image.alt='';image.setAttribute('aria-hidden','true');
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 sprite.dataset.patinaVersion='1';sprite.append(image);
 // Retain the old fallback until the combined sprite has actually loaded.
 if(sprite.querySelector('.depot-rack-cutout'))return;
 const visual=weaponAppearancePreview(sprite.dataset.visibleModel,family,serial,uses);
 if(visual?.kind!=='model')return;
 const model=sprite.ownerDocument.createElement('img');model.className='depot-individual-art';model.alt='';model.hidden=true;
 model.setAttribute('aria-hidden','true');
 model.addEventListener('load',()=>{if(!model.naturalWidth||!model.naturalHeight){model.remove();return;}if(sprite.dataset.artState==='model')return;model.hidden=false;sprite.dataset.artState='individual';},{once:true});
 model.addEventListener('error',()=>model.remove(),{once:true});
 sprite.append(model);model.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(visual.overlay);
}
