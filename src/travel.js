import {CONTACTS} from './cityContacts.js';
import {weaponDefinition} from './loadout.js';
import {AMMO_LOTS} from './ammunitionCatalog.js';
import {normalizeAmmoStock} from './ammunitionStock.js';
import {validateWeaponInstances} from './weaponInstances.js';
import {normalizeMagazines} from './magazines.js';
import {hidden} from './concealment.js';
import {cityRoute,cityRoutes,gunBribe} from './jobExpenses.js';
// Being somewhere else. What does not go in the bags stays locked at home, out
// of the wallet every screen reads: abroad there is no store to fall back on.
export const ZONES=Object.freeze({'Madrid':'Europe/Madrid','Perpiñán':'Europe/Paris','Marsella':'Europe/Paris','Basilea':'Europe/Zurich','Luxemburgo':'Europe/Luxembourg','Nápoles':'Europe/Rome','Belgrado':'Europe/Belgrade','Estambul':'Europe/Istanbul','Dubái':'Asia/Dubai','Buenos Aires':'America/Argentina/Buenos_Aires','Asunción':'America/Asuncion','Londres':'Europe/London','Bangkok':'Asia/Bangkok'});
export const HOME_ZONE='Europe/Madrid';
// Two guns a head: more than that is a shipment.
export const MAX_BAGS=4;
export const MOTELS=Object.freeze({'Madrid':'madrid','Perpiñán':'motel','Marsella':'motel','Basilea':'pension','Luxemburgo':'pension','Belgrado':'pension','Nápoles':'levante','Estambul':'levante','Buenos Aires':'pampas','Asunción':'desert','Dubái':'gulf','Londres':'london','Bangkok':'bangkok'});
export const canVisit=city=>Object.hasOwn(CONTACTS,city)&&!!cityRoute(city);
export const localTime=(zone,at=new Date())=>new Intl.DateTimeFormat('es-ES',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at);
export const awayFrom=record=>record?.away?.city??null;
// By land, and with somebody waiting on the other side, there is a path without
// uniforms. The guide charges for the walk, not for what is in the bags.
const BY_LAND=new Set(['Furgoneta','Camión','Convoy']);
export const guideFee=(city,way=null)=>{const route=cityRoute(city,way);return route&&BY_LAND.has(route.way)&&route.watch>0?14+route.watch*8:null;};
export const travelPasses=(city,known=false,way=null)=>known&&guideFee(city,way)!==null?['open','bribe','hidden']:['open','bribe'];
export function travelQuote(city,models=[],craft=50,pass='bribe',way=null){
 const route=cityRoute(city,way);if(!canVisit(city)||!route)return null;
 const hiding=pass==='open'||!models.length?0:pass==='hidden'?guideFee(city,way):route.watch*6+Math.round(models.reduce((sum,id)=>sum+gunBribe(id,route.watch),0)*hidden(craft));
 return {way:route.way,watch:route.watch,travel:route.fare,palms:route.palms,hiding,total:route.fare+route.palms+hiding,back:route.fare};
}
export const cheapestTrip=(city,back=false)=>Math.min(...cityRoutes(city).map(r=>{const q=travelQuote(city,[],50,'bribe',r.way);return back?q.back:q.total;}));
const tally=items=>{const out={};for(const i of items)out[i.model]=(out[i.model]??0)+1;return out;};
const split=(stock,keep)=>{const yes={},no={};for(const [id,n] of Object.entries(stock??{}))(keep(id)?yes:no)[id]=n;return [yes,no];};
const add=(a,b)=>{const out={...a};for(const [id,n] of Object.entries(b??{}))out[id]=(out[id]??0)+n;return out;};
// Only the bags travel; rounds and magazines follow the guns they fit.
export function packBags(record,city,serials){
 const items=record.weaponInstances.items,bags=items.filter(i=>serials.includes(i.serial)),left=items.filter(i=>!serials.includes(i.serial));
 const fits=new Set(bags.map(i=>weaponDefinition(i.model).caliber)),calibers=new Map(AMMO_LOTS.map(l=>[l.id,l.caliber]));
 const [ammoStock,ammoHome]=split(record.ammoStock,id=>fits.has(calibers.get(id))),[magazines,magazinesHome]=split(record.magazines,id=>bags.some(i=>i.model===id));
 const ravens=left.filter(i=>i.model==='kyonshang').length;
 return {...record,away:{city,since:record.settled,home:{items:left,ammoStock:ammoHome,magazines:magazinesHome}},ammoStock,ammoWarehouse:1,magazines,starterUnitsSold:(record.starterUnitsSold??0)+ravens,weaponInstances:{...record.weaponInstances,items:bags},equipmentUnits:{...record.equipmentUnits,weapons:tally(bags)}};
}
export function unpackBags(record){
 const {away,...rest}=record;if(!away)return record;
 const {items:left,ammoStock,magazines}=away.home,items=[...rest.weaponInstances.items,...left].sort((a,b)=>a.serial-b.serial),ravens=left.filter(i=>i.model==='kyonshang').length;
 return {...rest,ammoStock:add(rest.ammoStock,ammoStock),magazines:add(rest.magazines,magazines),starterUnitsSold:Math.max(0,(rest.starterUnitsSold??0)-ravens),weaponInstances:{...rest.weaponInstances,items},equipmentUnits:{...rest.equipmentUnits,weapons:tally(items)}};
}
export function normalizeAway(raw,ledger,settled){
 if(!raw||!canVisit(raw.city)||!Number.isSafeInteger(raw.since)||raw.since<0||raw.since>settled||!ledger||!Array.isArray(raw.home?.items))return null;
 const items=raw.home.items,seen=new Set(ledger.items.map(i=>i.serial));
 if(items.some(i=>seen.has(i?.serial))||!validateWeaponInstances(tally(items),{version:1,nextSerial:ledger.nextSerial,items}))return null;
 return {city:raw.city,since:raw.since,home:{items,ammoStock:normalizeAmmoStock(raw.home.ammoStock),magazines:normalizeMagazines(raw.home.magazines??{},tally(items))}};
}
// Every town as it looks on arrival.
const PHOTOS=Object.freeze({'Madrid':'madrid','Barcelona':'barcelona','Perpiñán':'perpignan','Marsella':'marseille','Basilea':'basel','Luxemburgo':'luxembourg','Nápoles':'naples','Belgrado':'belgrade','Estambul':'istanbul','Dubái':'dubai','Buenos Aires':'buenosaires','Asunción':'asuncion','Londres':'london','Bangkok':'bangkok'});
export const cityPhoto=city=>PHOTOS[city]?'/art/cities/'+PHOTOS[city]+'-v1.webp':null;
