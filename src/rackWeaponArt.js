import {assetUrl} from './assetUrl.js';
import {weaponDefinition} from './loadout.js';
import {mountWeaponPatina} from './weaponPatina.js';
import {BERETTA_RACK_ART} from './berettaRackArt.js';
import {fittedPicture} from './fittedArt.js';
import {wearFilter,wearTier} from './weaponWear.js';
// Compact labels are model-specific. These are game catalog names, not an
// assessment of a real weapon. No hidden model is inferred from a serial.
const SHORT=Object.freeze({service:'Glock 18',sidearm:'Beretta 92','beretta-92fs-22':'Beretta 92 .22',kyonshang:'Raven MP-25',glock17:'Glock 17','glock17-22':'Glock 17 .22',p226:'P226',usp:'USP',mp5:'MP5',uzi:'Uzi',p90:'P90',mp7:'MP7','veil-4':'MP5K','cobre-9':'J-22','torque-38':'Rossi 68','rata-9':'Škorpion','zabala-12':'Zabala',r870:'Rem. 870','star-bm':'Star BM','beretta-81':'Beretta 81',ak47:'AK-47','scar-l':'SCAR-L','five-seven':'Five-seveN',tt33:'TT-33',makarov:'Makarov','beretta-950':'Beretta 950','baby-25':'Baby Browning',ppk:'PPK','sw-10':'S&W 10',detective:'Colt Detective',cz82:'CZ 82',aps:'Stechkin',cz52:'CZ 52',ppsh:'PPSh-41','ruger-57':'Ruger-57',ucp:'HK UCP',cpw:'CPW',m4a1:'M4A1',g36c:'HK G36C',sks:'SKS',vz58:'vz. 58',spas12:'SPAS-12',
 'star-s':'Star S','astra-cub':'Astra Cub','mab-d':'MAB D','beretta-70':'Beretta 70','zastava-70':'Zastava M70','ballester':'Ballester','llama-38':'Llama .38','taurus-82':'Taurus 82',
 'mustang-380':'Mustang','bersa-380':'Bersa 380','beretta-84':'Beretta 84',m1911:'M1911',p220:'P220',glock21:'Glock 21','python-357':'Python',gp100:'GP100','sw-19':'S&W 19','sw-29':'S&W 29',redhawk:'Redhawk','deagle-44':'Desert Eagle',p38:'P38',luger:'Luger P08',hipower:'Hi-Power','mark-2':'Mark II',
 c96:'C96',webley:'Webley',saa:'Single Action',fn1910:'FN 1910','astra-600':'Astra 600','sw-36':'S&W 36',glock19:'Glock 19',p320:'P320',hk45:'HK45',cz75:'CZ 75',p22:'P22','lcp-380':'Ruger LCP',
 'p99':'P99','usp-compact':'USP Compact','px4':'Px4 Storm','fn509':'FN 509','cz-p10':'CZ P-10','p365':'P365'});
// Add only individually reviewed transparent runtime assets here. Existing
// catalog family cards are deliberately not accepted as model cutouts.
export const APPROVED_RACK_ART=Object.freeze({});
// Art authored for the stock room: the mounted rack and the unit inspection.
// The operative dossier keeps its own renderer.
const RACK_ART_ROOT='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/armory/rack-sprites/v1/';
// Bundled cutouts ship with the game, in the same 480 x 256 frame as the remote ones.
const LOCAL_RACK_ART=(import.meta.env?.BASE_URL||'/')+'art/weapons/rack/';
export const RACK_DISPLAY_ART=Object.freeze({
 ...Object.fromEntries(['glock17','p226','mp5'].map(id=>[id,RACK_ART_ROOT+id+'-rack-v1.webp'])),
 uzi:assetUrl(LOCAL_RACK_ART+'uzi-rack-v1.webp'),
 ...Object.fromEntries(['usp','p90','mp7','veil-4','ak47','scar-l','five-seven','tt33','makarov','beretta-950','baby-25','ppk','sw-10','detective','cz82','aps','cz52','ppsh','ruger-57','ucp','cpw','m4a1','g36c','sks','vz58','spas12','mustang-380','bersa-380','beretta-84','m1911','p220','glock21','python-357','gp100','sw-19','sw-29','redhawk','deagle-44','p38','luger','hipower','mark-2','c96','webley','saa','fn1910','astra-600','sw-36','glock19','p320','hk45','cz75','p22','lcp-380','star-s','astra-cub','mab-d','beretta-70','zastava-70','ballester','llama-38','taurus-82','p99','usp-compact','px4','fn509','cz-p10','p365'].map(id=>[id,assetUrl(LOCAL_RACK_ART+id+'-rack-v1.webp')])),
 r870:assetUrl(LOCAL_RACK_ART+'r870-rack-v1.webp'),
 'zabala-12':assetUrl(LOCAL_RACK_ART+'zabala-12-rack-v1.webp'),
 sidearm:BERETTA_RACK_ART,
 'beretta-92fs-22':BERETTA_RACK_ART
});
const TRANSPARENT_RACK_ART=Object.freeze({
 kyonshang:'raven-mp25.png',
 'star-bm':'star-bm.png',
 'torque-38':'rossi-model-68.png',
 'cobre-9':'jennings-j-22.png',
 'beretta-81':'beretta-81-cheetah.png'
});
const COMFY_RACK_MODELS=new Set(['torque-38','cobre-9','beretta-81']);
export function rackVisualIdentity(visibleModel){
 const model=weaponDefinition(visibleModel);
 if(!model)return {model:null,label:'Sin identificar',family:'unknown',art:null};
 return {model:model.id,label:SHORT[model.id]??model.name,family:model.category,art:Object.hasOwn(APPROVED_RACK_ART,model.id)?APPROVED_RACK_ART[model.id]:null};
}
// A readable inscription is not a completed identification. Preserve that
// distinction on the compact plaque too, not just in the detailed record.
export function rackPlaqueLabel(unit){
 const identity=rackVisualIdentity(unit.visibleModel);
 if(!unit.itemId?.startsWith('unknown-'))return identity.label;
 if(identity.model)return identity.label+' ?';
 // Brand-only labels originate in stockDisplayItems, never the hidden model.
 const marking=unit.name?.split(' · ')[0];
 return marking&&marking!=='Arma sin identificar'?marking+' ?':'Sin identificar';
}
export function mountRackCutout(sprite,identity,seed=0,fitted=null){
 if(identity.model)sprite.dataset.visibleModel=identity.model;
 if(!identity.art)return;
 const image=sprite.ownerDocument.createElement('img');
 image.alt='';image.className='depot-rack-cutout';image.hidden=true;
 const worn=wearFilter(sprite.ownerDocument,identity.condition,seed);if(worn)image.style.filter=worn;
 image.addEventListener('load',()=>{
  if(!image.naturalWidth||!image.naturalHeight||(identity.artRatio&&Math.abs(image.naturalWidth/image.naturalHeight-identity.artRatio)>.025)){image.remove();return;}
  const dressed=fitted?fittedPicture(sprite.ownerDocument,identity.model,fitted,identity.art,worn):null;
  if(dressed)image.replaceWith(dressed);else image.hidden=false;
  sprite.dataset.artState='model';
 },{once:true});
 image.addEventListener('error',()=>{image.remove();},{once:true});
 sprite.append(image);image.src=identity.art;
}

// Start the existing individual SVG first: failed, absent or slow remote art
// never leaves a blank slot. Used by the physical rack and the stock inspection.
// With a condition, the picture shows it. `face` picks which stains, for the
// screens that want no hand-drawn marks and so pass no seed.
export function mountRackDisplayArt(sprite,identity,seed,uses=0,condition=null,face=seed,fitted=null){
 if(identity.model)sprite.dataset.visibleModel=identity.model;
 mountWeaponPatina(sprite,identity.family,seed,uses);
 const cutout=Object.hasOwn(TRANSPARENT_RACK_ART,identity.model)?TRANSPARENT_RACK_ART[identity.model]:null;
 const skorpion=identity.model==='rata-9';
 const art=skorpion?'https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1/models/skorpion-card-right-v2.png':cutout?RACK_ART_ROOT+cutout:Object.hasOwn(RACK_DISPLAY_ART,identity.model)?RACK_DISPLAY_ART[identity.model]:null;
 if(art)mountRackCutout(sprite,{...identity,condition,art,artRatio:skorpion?1216/856:cutout?(COMFY_RACK_MODELS.has(identity.model)?1216/856:1495/1052):480/256},face,fitted);
 if(wearTier(condition))sprite.dataset.wear=String(wearTier(condition));
}
