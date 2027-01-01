import {citySite} from './worldMap.js';
import {gunPast,gunTale} from './gunPast.js';
import {weaponDefinition} from './loadout.js';
// Somebody carried it before. With the name that goes with a number, a noisy
// night can be left at another man's door: his gun on the floor, his cases all
// around, and the police happy to close everything they had open.
export const NAME_PRICE=70,OWNED_FROM=4,FRAME_SLIP=15;
const PEOPLE=Object.freeze([
 ['persianas','«El Persianas»'],['sacristan','«El Sacristán»'],['pastilla','«Pastilla»'],['notaria','«La Notaria»'],['dosmoviles','«Dos Móviles»'],['mediokilo','«Medio Kilo»'],
 ['bengala','«Tito Bengala»'],['viuda','«La Viuda»'],['maitre','«El Maître»'],['pantumaca','«Pantumaca»'],['ferralla','«Ferralla»'],['domingos','«Domingos»']]);
const IDS=new Set(PEOPLE.map(([id])=>id));
const mix=text=>{let h=2166136261;for(const ch of text)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),0x5bd1e995);return (h^(h>>>13))>>>0;};
// Who it was, and whether he is still around to be blamed.
export function gunOwner(gun){
 if(gunPast(gun)<OWNED_FROM)return null;
 const h=mix('dueño|'+gun.model+'|'+gun.serial),[id,name]=PEOPLE[h%PEOPLE.length],gone=/cumple condena/.test(gunTale(gun))||(h>>>7)%7===0?'jail':(h>>>11)%8===0?'dead':null;
 return {id,name,gone};
}
export const ownerWords=(owner,framed=[])=>framed.includes(owner.id)?owner.name+'. Ya está dentro. Por lo vuestro.':owner.gone==='jail'?owner.name+'. Lleva un año a la sombra.':owner.gone==='dead'?owner.name+'. Lo enterraron en marzo.':'Era de '+owner.name+'. Y anda suelto.';
const serials=list=>Array.isArray(list)?[...new Set(list.filter(s=>Number.isSafeInteger(s)&&s>0))].slice(0,64):[];
export const normalizeNamed=serials;
export const normalizeFramed=list=>Array.isArray(list)?[...new Set(list.filter(id=>IDS.has(id)))]:[];
// Every gang has its own iron, and the police know it. Cases of the right
// caliber and nothing else on the floor, and the night has another signature.
// It costs no gun, and it is worth less than one with a name.
export const GANGS=Object.freeze({
 bikers:Object.freeze({id:'bikers',name:'los moteros',calibers:Object.freeze(['.38 Special','.357 Magnum','Cal. 12']),europe:false}),
 east:Object.freeze({id:'east',name:'los del Este',calibers:Object.freeze(['9 × 18 mm','7,62 × 25 mm','7,62 × 39 mm']),europe:true}),
 street:Object.freeze({id:'street',name:'los del barrio',calibers:Object.freeze(['.22 LR','.25 ACP','.32 ACP','.380 ACP']),europe:false})
});
const inEurope=city=>{const at=citySite(city);return city==='Barcelona'||!!at&&at.lon>-12&&at.lon<41&&at.lat>35;};
// The people who were robbed tonight did not do it themselves.
export function gangFor(calibers,city,hit=null){
 const own=[...new Set(calibers)].filter(Boolean);if(!own.length)return null;
 return Object.values(GANGS).find(g=>g.id!==hit&&(!g.europe||inEurope(city))&&own.every(c=>g.calibers.includes(c)))?.id??null;
}
export const hitGang=tier=>/^bikers/.test(tier??'')?'bikers':/^(street|odd|debut)/.test(tier??'')?'street':null;
export const normalizeBlamed=raw=>Object.fromEntries(Object.keys(GANGS).filter(id=>Number.isSafeInteger(raw?.[id])&&raw[id]>0).map(id=>[id,Math.min(9,raw[id])]));
export const GANG_COOLS=25,GANG_SLIP=10;
// The same story told twice is a worse story, and a gun the police already
// have on file gives its owner away whatever it fires.
export const gangOdds=(scene,blamed={})=>Math.max(5,65-(scene.seen?20:0)-(scene.known?35:0)-(blamed[scene.gang]??0)*20);
export const gangHolds=(scene,blamed)=>mix('banda|'+scene.city+'|'+scene.run+'|'+scene.gang)%100<gangOdds(scene,blamed);
export function normalizeScene(raw,issued,settled){
 if(!raw||issued!==settled||raw.run!==settled||typeof raw.city!=='string'||!/^[\p{L} ]{2,24}$/u.test(raw.city)||!Array.isArray(raw.calibers))return null;
 const guns=serials(raw.serials);const gang=typeof raw.gang==='string'&&Object.hasOwn(GANGS,raw.gang)?raw.gang:null;return guns.length||gang?{run:raw.run,city:raw.city,serials:guns,calibers:[...new Set(raw.calibers.filter(c=>typeof c==='string'&&c.length<24))].slice(0,8),seen:raw.seen===true,...(gang?{gang}:{}),...(gang&&raw.known===true?{known:true}:{})}:null;
}
// What was fired tonight and could belong to somebody else's story. A quiet
// night leaves nothing to explain.
export function sceneAfter({run,city,heat,items,fired,report,mercenary,hit=null}){
 if(!city||!(heat>0))return null;
 const named=new Set(mercenary?.named??[]),framed=mercenary?.framed??[],used=items.filter(i=>fired.includes(i.serial)),guns=used.filter(i=>{const who=named.has(i.serial)&&gunOwner(i);return who&&!who.gone&&!framed.includes(who.id);});
 const calibers=used.map(i=>weaponDefinition(i.model)?.caliber),traced=new Set(mercenary?.traced??[]);
 return normalizeScene({run,city,gang:gangFor(calibers,city,hit),known:used.some(i=>traced.has(i.serial)),serials:guns.map(i=>i.serial),calibers,seen:report?.police==='arrived'||report?.compromised===true},run,run);
}
// Other people's cases on the floor and faces at the window spoil the tale.
export function frameOdds(scene,gun){
 const others=scene.calibers.filter(c=>c!==weaponDefinition(gun.model)?.caliber).length;
 return Math.max(10,90-others*25-(scene.seen?25:0));
}
export const frameHolds=(scene,gun)=>mix('marrón|'+scene.city+'|'+scene.run+'|'+gun.serial)%100<frameOdds(scene,gun);
