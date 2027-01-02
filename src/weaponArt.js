import {assetUrl} from './assetUrl.js';
import {accessoryDefinition,isSuppressor,fittedDefinition,partAt} from './accessoryCatalog.js';
import {weaponDefinition} from './loadout.js';
import {ammoLotProfile,AMMO_LOTS} from './ammunitionCatalog.js';

// These are illustrative family cards, not depictions of individual models.
// The catalog and simulation remain the authoritative source of game items.
export const DEFAULT_WEAPON_ART_BASE='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1';
const FAMILY_ART=Object.freeze({
 pistols:Object.freeze({file:'pistol-base.webp',label:'Pistolas',width:1000,height:242}),
 smgs:Object.freeze({file:'smg-base.webp',label:'Subfusiles',width:1000,height:242})
});
// Alternate illustrations remain family artwork, not photographs of named models.
const MODEL_FAMILY_VARIANTS=Object.freeze({
 service:Object.freeze({file:'glock-family-v3-base.webp',label:'Familia Glock',width:425,height:274}),
 glock17:Object.freeze({file:'glock-family-v3-base.webp',label:'Familia Glock',width:425,height:274}),
 sidearm:Object.freeze({file:'beretta-family-v3-base.webp',label:'Familia Beretta 92',width:425,height:274}),
 mp5:Object.freeze({file:'mp5-family-v3-base.webp',label:'Familia MP5',width:425,height:268}),
 kyonshang:Object.freeze({file:'pistol-alt-base.webp',label:'Pistolas',width:420,height:272}),
 mp7:Object.freeze({file:'pdw-base.webp',label:'Subfusiles compactos',width:421,height:272})
});
// User-supplied illustrations are bundled with the game and depict the base
// model only. Accessories stay described separately in the inventory views.
const LOCAL_MODEL_ART=Object.freeze({
 glock17:Object.freeze({path:'supplied/glock17.png',label:'Glock 17',width:1216,height:832}),
 'glock17-22':Object.freeze({path:'supplied/glock17.png',label:'Glock 17 Gen5',width:1216,height:832,baseOnly:true}),
 sidearm:Object.freeze({path:'supplied/beretta92.png',label:'Beretta 92',width:1216,height:832}),
 'beretta-92fs-22':Object.freeze({path:'supplied/beretta92.png',label:'Beretta 92 FS',width:1216,height:832,baseOnly:true}),
 kyonshang:Object.freeze({path:'generated/raven-mp25-img2img-6.png',label:'Raven Arms MP-25',width:1216,height:856}),
 'zabala-12':Object.freeze({path:'generated/zabala-12.webp',label:'Zabala recortada',width:1216,height:832}),
 usp:Object.freeze({path:'generated/usp.webp',label:'HK USP',width:1216,height:832}),
 p90:Object.freeze({path:'generated/p90.webp',label:'FN P90',width:1216,height:832}),
 mp7:Object.freeze({path:'generated/mp7.webp',label:'HK MP7',width:1216,height:832}),
 'veil-4':Object.freeze({path:'generated/veil-4.webp',label:'HK MP5K',width:1216,height:832}),
 r870:Object.freeze({path:'generated/r870.webp',label:'Remington 870',width:1216,height:832}),
 'five-seven':Object.freeze({path:'generated/five-seven.webp',label:'FN Five-seveN',width:1216,height:832}),
 tt33:Object.freeze({path:'generated/tt33.webp',label:'Tokarev TT-33',width:1216,height:832}),
 makarov:Object.freeze({path:'generated/makarov.webp',label:'Makarov PM',width:1216,height:832}),
 'beretta-950':Object.freeze({path:'generated/beretta-950.webp',label:'Beretta 950 Jetfire',width:1216,height:832}),
 'baby-25':Object.freeze({path:'generated/baby-25.webp',label:'Baby Browning',width:1216,height:832}),
 'ppk':Object.freeze({path:'generated/ppk.webp',label:'Walther PPK',width:1216,height:832}),
 'sw-10':Object.freeze({path:'generated/sw-10.webp',label:'S&W Model 10',width:1216,height:832}),
 'detective':Object.freeze({path:'generated/detective.webp',label:'Colt Detective Special',width:1216,height:832}),
 'cz82':Object.freeze({path:'generated/cz82.webp',label:'CZ 82',width:1216,height:832}),
 'aps':Object.freeze({path:'generated/aps.webp',label:'Stechkin APS',width:1216,height:832}),
 'cz52':Object.freeze({path:'generated/cz52.webp',label:'CZ 52',width:1216,height:832}),
 'ppsh':Object.freeze({path:'generated/ppsh.webp',label:'PPSh-41',width:1216,height:832}),
 'ruger-57':Object.freeze({path:'generated/ruger-57.webp',label:'Ruger-57',width:1216,height:832}),
 'mustang-380':Object.freeze({path:'generated/mustang-380.webp',label:'Colt Mustang',width:1216,height:832}),
 'star-s':Object.freeze({path:'generated/star-s.webp',label:'Star Model S',width:1216,height:832}),
 'astra-cub':Object.freeze({path:'generated/astra-cub.webp',label:'Astra Cub',width:1216,height:832}),
 'mab-d':Object.freeze({path:'generated/mab-d.webp',label:'MAB Model D',width:1216,height:832}),
 'beretta-70':Object.freeze({path:'generated/beretta-70.webp',label:'Beretta 70',width:1216,height:832}),
 'zastava-70':Object.freeze({path:'generated/zastava-70.webp',label:'Zastava M70',width:1216,height:832}),
 'ballester':Object.freeze({path:'generated/ballester.webp',label:'Ballester-Molina',width:1216,height:832}),
 'llama-38':Object.freeze({path:'generated/llama-38.webp',label:'Llama Martial',width:1216,height:832}),
 'taurus-82':Object.freeze({path:'generated/taurus-82.webp',label:'Taurus 82',width:1216,height:832}),
 'bersa-380':Object.freeze({path:'generated/bersa-380.webp',label:'Bersa Thunder 380',width:1216,height:832}),
 'beretta-84':Object.freeze({path:'generated/beretta-84.webp',label:'Beretta 84 Cheetah',width:1216,height:832}),
 'm1911':Object.freeze({path:'generated/m1911.webp',label:'Colt M1911',width:1216,height:832}),
 'p220':Object.freeze({path:'generated/p220.webp',label:'SIG Sauer P220',width:1216,height:832}),
 'glock21':Object.freeze({path:'generated/glock21.webp',label:'Glock 21',width:1216,height:832}),
 'python-357':Object.freeze({path:'generated/python-357.webp',label:'Colt Python',width:1216,height:832}),
 'gp100':Object.freeze({path:'generated/gp100.webp',label:'Ruger GP100',width:1216,height:832}),
 'sw-19':Object.freeze({path:'generated/sw-19.webp',label:'Smith & Wesson Model 19',width:1216,height:832}),
 'sw-29':Object.freeze({path:'generated/sw-29.webp',label:'Smith & Wesson Model 29',width:1216,height:832}),
 'redhawk':Object.freeze({path:'generated/redhawk.webp',label:'Ruger Redhawk',width:1216,height:832}),
 'deagle-44':Object.freeze({path:'generated/deagle-44.webp',label:'Desert Eagle .44',width:1216,height:832}),
 'p38':Object.freeze({path:'generated/p38.webp',label:'Walther P38',width:1216,height:832}),
 'luger':Object.freeze({path:'generated/luger.webp',label:'Luger P08',width:1216,height:832}),
 'hipower':Object.freeze({path:'generated/hipower.webp',label:'Browning Hi-Power',width:1216,height:832}),
 'mark-2':Object.freeze({path:'generated/mark-2.webp',label:'Ruger Mark II',width:1216,height:832}),
 'c96':Object.freeze({path:'generated/c96.webp',label:'Mauser C96',width:1216,height:832}),
 'webley':Object.freeze({path:'generated/webley.webp',label:'Webley Mk IV',width:1216,height:832}),
 'saa':Object.freeze({path:'generated/saa.webp',label:'Colt Single Action',width:1216,height:832}),
 'fn1910':Object.freeze({path:'generated/fn1910.webp',label:'FN 1910',width:1216,height:832}),
 'astra-600':Object.freeze({path:'generated/astra-600.webp',label:'Astra 600',width:1216,height:832}),
 'sw-36':Object.freeze({path:'generated/sw-36.webp',label:'S&W Model 36',width:1216,height:832}),
 'glock19':Object.freeze({path:'generated/glock19.webp',label:'Glock 19',width:1216,height:832}),
 'p320':Object.freeze({path:'generated/p320.webp',label:'SIG Sauer P320',width:1216,height:832}),
 'hk45':Object.freeze({path:'generated/hk45.webp',label:'HK45',width:1216,height:832}),
 'cz75':Object.freeze({path:'generated/cz75.webp',label:'CZ 75',width:1216,height:832}),
 'p99':Object.freeze({path:'generated/p99.webp',label:'Walther P99',width:1216,height:832}),
 'usp-compact':Object.freeze({path:'generated/usp-compact.webp',label:'HK USP Compact',width:1216,height:832}),
 'px4':Object.freeze({path:'generated/px4.webp',label:'Beretta Px4 Storm',width:1216,height:832}),
 'fn509':Object.freeze({path:'generated/fn509.webp',label:'FN 509',width:1216,height:832}),
 'cz-p10':Object.freeze({path:'generated/cz-p10.webp',label:'CZ P-10 C',width:1216,height:832}),
 'p365':Object.freeze({path:'generated/p365.webp',label:'SIG Sauer P365',width:1216,height:832}),
 'p22':Object.freeze({path:'generated/p22.webp',label:'Walther P22',width:1216,height:832}),
 'lcp-380':Object.freeze({path:'generated/lcp-380.webp',label:'Ruger LCP',width:1216,height:832}),
 'ucp':Object.freeze({path:'generated/ucp.webp',label:'HK UCP',width:1216,height:832}),
 'cpw':Object.freeze({path:'generated/cpw.webp',label:'CPW',width:1216,height:832}),
 'm4a1':Object.freeze({path:'generated/m4a1.webp',label:'M4A1',width:1216,height:832}),
 'g36c':Object.freeze({path:'generated/g36c.webp',label:'HK G36C',width:1216,height:832}),
 'sks':Object.freeze({path:'generated/sks.webp',label:'SKS',width:1216,height:832}),
 'vz58':Object.freeze({path:'generated/vz58.webp',label:'vz. 58',width:1216,height:832}),
 'spas12':Object.freeze({path:'generated/spas12.webp',label:'SPAS-12',width:1216,height:832}),
 ak47:Object.freeze({path:'generated/ak47.webp',label:'AK-47',width:1216,height:832}),
 'scar-l':Object.freeze({path:'generated/scar-l.webp',label:'FN SCAR-L',width:1216,height:832})
});
const R2_MODEL_ART=Object.freeze({
 'cobre-9':Object.freeze({file:'models/jennings-j-22.webp',label:'Jennings J-22'}),
 'torque-38':Object.freeze({file:'models/rossi-model-68.webp',label:'Rossi Model 68'}),
 'rata-9':Object.freeze({file:'models/skorpion-card-right-v2.png',label:'Škorpion vz. 61'}),
 'star-bm':Object.freeze({file:'models/star-bm.webp',label:'Star BM'}),
 'beretta-81':Object.freeze({file:'models/beretta-81-cheetah.webp',label:'Beretta 81 Cheetah'})
});
export function weaponArt(id,base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 const family=weaponDefinition(id)?.category;
 if(!base||base==='off')return null;
 const model=Object.hasOwn(R2_MODEL_ART,id)?R2_MODEL_ART[id]:null;
 if(family&&model)return {family,label:model.label,width:1216,height:856,url:base.replace(/\/+$/,'')+'/'+model.file,modelIllustration:true,remoteModelIllustration:true};
 const local=Object.hasOwn(LOCAL_MODEL_ART,id)?LOCAL_MODEL_ART[id]:null;
 if(family&&local)return {family,label:local.label,width:local.width,height:local.height,url:assetUrl((import.meta.env?.BASE_URL||'/')+'art/weapons/'+local.path),modelIllustration:true,...(local.baseOnly?{baseOnly:true}:{})};
 const asset=family&&Object.hasOwn(FAMILY_ART,family)?(Object.hasOwn(MODEL_FAMILY_VARIANTS,id)?MODEL_FAMILY_VARIANTS[id]:FAMILY_ART[family]):null;
 if(!asset)return null;
 return {family,label:asset.label,width:asset.width,height:asset.height,url:base.replace(/\/+$/,'')+'/'+asset.file};
}
// Model illustrations show the base weapon in every context. Accessories are
// described in text, rather than suggesting they are depicted in the image.
export function equippedWeaponArt(id,accessory=null,base=undefined){
 const art=weaponArt(id,base);
 if(!art||!fittedDefinition(accessory))return art;
 if(art.modelIllustration)return art;
 const artBase=(base??(import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE)).replace(/\/+$/,'');
 if(art.family==='pistols'&&isSuppressor(accessory))return {...art,modelIllustration:false,label:FAMILY_ART[art.family].label,width:680,height:216,url:artBase+'/pistol.webp'};
 const prefix=art.family==='pistols'?'pistol':art.family==='smgs'?'smg':null;
 return prefix?{...art,modelIllustration:false,label:FAMILY_ART[art.family].label,width:440,height:440,url:artBase+'/'+prefix+'-'+(isSuppressor(accessory)?'suppressor':partAt(accessory,'sight')??accessory)+'.webp'}:null;
}
// Only the matching selected operative slot can supply fitted art.
// Catalog art never inherits accessories from owned or assigned weapons.
export function armoryArtAccessory(id,slot,market=false){
 return !market&&weaponDefinition(id)&&slot?.weapon===id?fittedDefinition(slot.accessory)?.id??null:null;
}
export function createCatalogWeaponArt(id,doc=globalThis.document){
 return createWeaponArt(id,doc,'',null,'catalog');
}
export function createWeaponArt(id,doc=globalThis.document,slotLabel='',accessory=null,context='equipped'){
 const weapon=weaponDefinition(id);if(!weapon)return null;
 const catalog=context==='catalog';
 const art=catalog?weaponArt(id):equippedWeaponArt(id,accessory);
 const family=({pistols:'Pistolas',smgs:'Subfusiles',shotguns:'Escopetas',rifles:'Fusiles'})[weapon.category];
 const attachment=fittedDefinition(accessory);
 if(!art){
  const card=doc.createElement('figure');card.className='weapon-family-art';card.dataset.artState='unillustrated';
  const viewport=doc.createElement('div');viewport.className='weapon-art-viewport';
  const label=doc.createElement('span');label.className='weapon-art-placeholder';label.textContent=family;viewport.append(label);
  const caption=doc.createElement('figcaption');caption.textContent=(slotLabel?slotLabel+' · ':'')+(attachment?attachment.name:'Arma base · accesorios por separado');
  card.append(viewport,caption);return card;
 }
 const description=art.baseOnly?'Ilustración de serie · conversión no representada'+(attachment&&!catalog?' · '+attachment.name+' equipado por separado':''):art.modelIllustration?(attachment&&!catalog?'Arma de serie · '+attachment.name+' equipado por separado':'Ilustración de modelo · de serie'):(catalog||!attachment?'Arte de familia · de serie':'Arte de familia · '+attachment.name+' equipado');
 return createArtCard(doc,art,(slotLabel?slotLabel+' · ':'')+description,catalog?'catalog':'equipped');
}
export function accessoryArt(id,base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 const item=accessoryDefinition(id);
 return item&&base&&base!=='off'?{label:item.name,width:440,height:440,url:base.replace(/\/+$/,'')+'/accessory-'+(isSuppressor(item.id)?'suppressor':item.id)+'.webp'}:null;
}
export function createAccessoryArt(id,doc=globalThis.document){
 const art=accessoryArt(id);
 return art?createArtCard(doc,art,'Arte de accesorio','accessory'):null;
}
function createArtCard(doc,art,captionText,context){
 const card=doc.createElement('figure');card.className='weapon-family-art';card.dataset.artState='loading';card.dataset.artContext=context;
 if(art.modelIllustration)card.dataset.modelIllustration='true';
 const viewport=doc.createElement('div');viewport.className='weapon-art-viewport';
 const image=doc.createElement('img');image.alt='';image.decoding='async';image.loading='lazy';image.width=art.width;image.height=art.height;image.hidden=true;
 const fallback=doc.createElement('span');fallback.className='weapon-art-placeholder';fallback.setAttribute('aria-hidden','true');fallback.textContent=art.label;
 const caption=doc.createElement('figcaption');caption.textContent=captionText;
 image.addEventListener('load',()=>{card.dataset.artState='ready';image.hidden=false;fallback.hidden=true;},{once:true});
 image.addEventListener('error',()=>{card.dataset.artState='fallback';image.hidden=true;fallback.hidden=false;},{once:true});
 // Reserve the same display area in all states. A hidden image cannot reliably
 // lazy-load, so request these small family assets eagerly when a card is built.
 image.loading='eager';viewport.append(image,fallback);card.append(viewport,caption);image.src=art.url;
 return card;
}
// The medkit already exists in the simulation. Keep the original SVG until
// the optional illustration is successfully loaded, and on CDN failure.
export function medkitArtUrl(base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 return base&&base!=='off'?base.replace(/\/+$/,'')+'/medkit.webp':null;
}
// SVGElement has no `hidden` property; set the attribute so CSS can hide it.
function setHidden(node,hidden){node.hidden=hidden;node.toggleAttribute?.('hidden',hidden);}
function mountOptionalPropArt(host,url,className,fallback){
 if(!host||!url||host.querySelector('img'))return;
 const image=host.ownerDocument.createElement('img');
 image.alt='';image.className=className;image.hidden=true;image.decoding='async';
 image.addEventListener('load',()=>{image.hidden=false;if(fallback)setHidden(fallback,true);},{once:true});
 image.addEventListener('error',()=>{image.hidden=true;if(fallback)setHidden(fallback,false);},{once:true});
 host.append(image);image.src=url;
 return image;
}
export function mountMedkitArt(host){
 return mountOptionalPropArt(host,medkitArtUrl(),'inventory-medkit-art',host?.querySelector('svg'));
}
// Game-only supplies share one illustration per actual catalogue quality.
export function supplyArtUrl(id,base=import.meta.env?.VITE_WEAPON_ART_BASE||DEFAULT_WEAPON_ART_BASE){
 // Special rounds share the service crate art until they have their own.
 const quality=ammoLotProfile(id)?.quality,variant=id==='jammer'?'jammer':['hollow','subsonic','piercing'].includes(quality)?'standard':quality;
 return variant&&base&&base!=='off'?base.replace(/\/+$/,'')+'/supply-'+variant+'-v1.webp':null;
}
export function supplyArtTargets(base=DEFAULT_WEAPON_ART_BASE){
 return [...new Set([...AMMO_LOTS.map(l=>supplyArtUrl(l.id,base)),supplyArtUrl('jammer',base)].filter(Boolean))];
}
export function mountSupplyArt(host,id,fallback){
 const image=mountOptionalPropArt(host,supplyArtUrl(id),'nexo-supply-illustration',fallback);
 if(image){image.width=440;image.height=440;}
 return image;
}
