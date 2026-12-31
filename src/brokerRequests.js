import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {weaponReferenceValue,NEXO_WEAPON_CATALOG} from './armoryEconomy.js';
import {ACCESSORIES,accessoryDefinition} from './accessoryCatalog.js';
import {AMMO_LOTS,ammoLotProfile,AMMO_BOX_ROUNDS} from './ammunitionCatalog.js';
import {magazinePrice,normalizeMagazines,takesMagazines} from './magazines.js';
import {mergeAmmoStock} from './ammunitionStock.js';
import {reconcileWeaponInstances} from './weaponInstances.js';
import {nexoDeliveryDraw,nexoTrustTier} from './nexoReputation.js';
import {tieOf,trustLevel,tiesAfterTrade} from './brokerTies.js';
const MAX_MESSAGES=24;
const hash=value=>[...value].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
const item=(kind,id)=>{
 if(kind==='magazine'&&takesMagazines(id))return {kind,id,label:'Cargador · '+weaponDefinition(id).name,base:magazinePrice(id),model:id};
 if(kind==='weapon'&&id!==STARTER_WEAPON.id&&weaponDefinition(id))return {kind,id,label:weaponDefinition(id).name,base:weaponReferenceValue(id),model:id};
 if(kind==='ammo'&&ammoLotProfile(id))return {kind,id,label:ammoLotProfile(id).label+' · '+AMMO_BOX_ROUNDS+' balas',base:ammoLotProfile(id).price,lot:id};
 if(kind==='accessory'&&accessoryDefinition(id))return {kind,id,label:accessoryDefinition(id).name,base:accessoryDefinition(id).price,item:id};
 return null;
};
export const requestTrust=(wallet,broker)=>broker.id==='nexo'?nexoTrustTier(wallet.nexoReputation):trustLevel(tieOf(wallet,broker.id).trust);
export function brokerRequestCatalog(wallet,broker){
 if(!broker||broker.desk)return [];
 const owned=Object.keys(wallet.equipmentUnits?.weapons??{}),nexo=broker.id==='nexo',weapons=nexo?NEXO_WEAPON_CATALOG.map(w=>w.id):broker.weapons??[],accessories=nexo?ACCESSORIES.map(a=>a.id):broker.accessories??[],calibers=new Set([...owned,...weapons].map(id=>weaponDefinition(id)?.caliber));
 return [...[...new Set([...owned.filter(id=>nexo||weapons.includes(id)),...weapons])].map(id=>item('magazine',id)),...weapons.map(id=>item('weapon',id)),...accessories.map(id=>item('accessory',id)),...AMMO_LOTS.filter(l=>calibers.has(l.caliber)&&(nexo||broker.ammo?.includes(l.quality))).map(l=>item('ammo',l.id))].filter(o=>o&&Number.isFinite(o.base)&&o.base>0);
}
// A message is plain text. Recognition requires a specific catalogue name,
// never reveals the entire supplier's catalogue to the player.
export const sanitizeRequestText=value=>(typeof value==='string'?value:'').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>]/gu,' ').replace(/\s+/g,' ').trim().slice(0,160);
const searchWords=value=>sanitizeRequestText(value).normalize('NFD').replace(/×/g,'x').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function matchBrokerRequest(wallet,broker,kind,text){
 const query=' '+searchWords(text)+' ';if(query.trim().length<3)return null;
 const candidates=brokerRequestCatalog(wallet,broker).filter(o=>o.kind===kind).map(o=>({offer:o,name:searchWords(o.model?weaponDefinition(o.model).name:o.lot?ammoLotProfile(o.lot).label:o.label),id:searchWords(o.id)}));
 const exact=candidates.filter(({name,id})=>[name,id].some(value=>value.length>=3&&query.includes(' '+value+' ')));
 if(exact.length)return exact.length===1?exact[0].offer:null;
 // A distinctive part of a firearm model is enough if only one matches.
 if(!['weapon','magazine'].includes(kind))return null;
 const partial=candidates.filter(({name})=>name.split(' ').some(word=>word.length>=5&&query.includes(' '+word+' ')));
 return partial.length===1?partial[0].offer:null;
}
function validRow(row,settled){
 return row&&item(row.kind,row.item)&&Number.isSafeInteger(row.requested)&&row.requested>=0&&row.requested<=settled&&Number.isSafeInteger(row.quantity??1)&&(row.quantity??1)>=1&&(row.quantity??1)<=(row.kind==='weapon'?1:3)&&Number.isSafeInteger(row.fee)&&row.fee>0&&Number.isSafeInteger(row.price)&&row.price>0&&typeof row.found==='boolean'&&Number.isSafeInteger(row.condition)&&row.condition>=1&&row.condition<=100;
}
export function normalizeBrokerRequests(raw,settled,ids){
 const active={},messages=[];
 for(const id of ids){const row=raw?.active?.[id];if(validRow(row,settled)&&(row.requested===settled||row.found))active[id]={kind:row.kind,item:row.item,quantity:row.quantity??1,requested:row.requested,fee:row.fee,price:row.price,found:row.found,condition:row.condition,...(sanitizeRequestText(row.message)?{message:sanitizeRequestText(row.message)}:{})};}
 const seen=new Set();for(const m of Array.isArray(raw?.messages)?raw.messages:[]){if(!ids.includes(m?.broker)||!validRow(m,settled)||m.requested>=settled||seen.has(m.broker+':'+m.requested))continue;seen.add(m.broker+':'+m.requested);messages.push({broker:m.broker,kind:m.kind,item:m.item,quantity:m.quantity??1,requested:m.requested,fee:m.fee,price:m.price,found:m.found,condition:m.condition,...(sanitizeRequestText(m.message)?{message:sanitizeRequestText(m.message)}:{}),read:m.read===true});}
 return {active,messages:messages.sort((a,b)=>b.requested-a.requested).slice(0,MAX_MESSAGES)};
}
export function requestQuote(wallet,broker,kind,id,quantity=1){
 const selected=brokerRequestCatalog(wallet,broker).find(o=>o.kind===kind&&o.id===id);
 if(!selected||!Number.isSafeInteger(quantity)||quantity<1||quantity>(kind==='weapon'?1:3))return {ok:false,reason:'unknown'};
 const tier=requestTrust(wallet,broker),required=broker.id==='nexo'?2:1,held=wallet.supplyRequests?.active?.[broker.id];
 const price=Math.max(1,Math.ceil(selected.base*(broker.markup??1.25)*(kind==='weapon'?.8:1))*quantity),fee=Math.max(5,Math.ceil(price*.2));
 const reason=wallet.issued!==wallet.settled?'deployed':tier<required?'trust':held?'pending':wallet.balance<fee?'funds':null;
 return {ok:!reason,reason,kind,id,quantity,price,fee,chance:Math.min(90,60+10*tier),requested:wallet.settled};
}
export function placeBrokerRequest(wallet,broker,kind,id,expected){
 const quote=requestQuote(wallet,broker,kind,id,expected?.quantity),reject=reason=>({accepted:false,reason,record:wallet});
 if(!quote.ok)return reject(quote.reason);if(!expected||!['kind','id','quantity','price','fee','requested'].every(k=>quote[k]===expected[k]))return reject('stale');
 const request={kind,item:id,quantity:quote.quantity,requested:wallet.settled,fee:quote.fee,price:quote.price,found:nexoDeliveryDraw(wallet.settled+1,hash(broker.id+':'+kind+':'+id))<quote.chance/100,condition:kind==='weapon'?Math.min(100,Math.max(1,broker.condition?.[1]??75)):100,...(sanitizeRequestText(expected.message)?{message:sanitizeRequestText(expected.message)}:{})};
 const state=wallet.supplyRequests??{active:{},messages:[]};return {accepted:true,price:quote.fee,record:{...wallet,balance:wallet.balance-quote.fee,supplyRequests:{...state,active:{...state.active,[broker.id]:request}}}};
}
// Runs settle even on defeat. A message is created just once at the next run;
// the result can neither be accelerated nor rerolled by opening the BBS.
export function settleBrokerRequests(raw,settled){
 const state=raw??{active:{},messages:[]},active={...state.active},messages=[...state.messages];
 for(const [broker,row] of Object.entries(active))if(row.requested+1===settled){messages.unshift({broker,...row,read:false});if(!row.found)delete active[broker];}
 return {active,messages:messages.slice(0,MAX_MESSAGES)};
}
export function requestedOffer(wallet,broker){
 const row=wallet.supplyRequests?.active?.[broker];if(!row||!row.found||row.requested>=wallet.settled)return null;
 const data=item(row.kind,row.item);return data?{...data,id:'q:'+row.requested,label:(row.quantity>1?row.quantity+' × ':'')+data.label,quantity:row.quantity??1,price:row.price,condition:row.condition,left:1,request:true,aside:true}:null;
}
export function requestMessages(wallet){return (wallet.supplyRequests?.messages??[]).map(row=>({...row,label:(row.quantity>1?row.quantity+' × ':'')+(item(row.kind,row.item)?.label??row.item),id:row.broker+':'+row.requested}));}
export function readRequestMessages(wallet){const state=wallet.supplyRequests??{active:{},messages:[]};return {...wallet,supplyRequests:{...state,messages:state.messages.map(row=>({...row,read:true}))}};}
export function declineBrokerRequest(wallet,broker){const state=wallet.supplyRequests,offer=requestedOffer(wallet,broker);if(!offer)return {accepted:false,reason:'pending',record:wallet};const active={...state.active};delete active[broker];return {accepted:true,record:{...wallet,supplyRequests:{...state,active}}};}
// Normal magazine stock rolls independently from the existing weapon and ammo
// shelves. Stable model IDs prevent a sale from shifting another stock line.
export function magazineMarketOffers(wallet,broker,models){
 const held=new Set(Object.keys(wallet.equipmentUnits?.weapons??{})),taken=new Set(wallet.brokerVisits?.settled===wallet.settled?wallet.brokerVisits.taken:[]),offers=[];
 for(const model of [...new Set(models)].filter(id=>held.has(id)&&takesMagazines(id))){
  const seed=hash(broker.id+':mag:'+model),count=Math.floor(nexoDeliveryDraw(wallet.settled+1,seed)*4),price=Math.ceil(magazinePrice(model)*(broker.markup??1.3));
  for(let n=0;n<count;n++){const id=broker.id+':mag:'+model+':'+n;if(!taken.has(id))offers.push({id,kind:'magazine',model,label:'Cargador · '+weaponDefinition(model).name,price,left:1});}
 }
 return offers;
}
export function buyMarketSupply(wallet,broker,offer,expected){
 const reject=reason=>({accepted:false,reason,record:wallet});
 if(wallet.issued!==wallet.settled)return reject('deployed');if(!offer)return reject('sold-out');if(offer.price!==expected)return reject('stale');if(wallet.balance<offer.price)return reject('funds');
 const next={...wallet,balance:wallet.balance-offer.price};if(offer.request){const declined=declineBrokerRequest(wallet,broker.id);if(!declined.accepted)return declined;next.supplyRequests=declined.record.supplyRequests;}else next.brokerVisits={settled:wallet.settled,taken:[...(wallet.brokerVisits?.settled===wallet.settled?wallet.brokerVisits.taken:[]),offer.stockId??offer.id]};
 if(broker.id!=='nexo')next.brokerTies=tiesAfterTrade(wallet,broker.id,wallet.settled);
 if(offer.kind==='magazine'){const stock=normalizeMagazines(wallet.magazines,wallet.equipmentUnits.weapons);const amount=(stock[offer.model]??0)+(offer.quantity??1);if(amount>999)return reject('overflow');next.magazines={...stock,[offer.model]:amount};}
 else if(offer.kind==='ammo')next.ammoStock=mergeAmmoStock(wallet.ammoStock,{[offer.lot]:AMMO_BOX_ROUNDS*(offer.quantity??1)});
 else if(offer.kind==='accessory')next.equipmentUnits={...wallet.equipmentUnits,accessories:{...wallet.equipmentUnits.accessories,[offer.item]:(wallet.equipmentUnits.accessories[offer.item]??0)+(offer.quantity??1)}};
 else if(offer.kind==='weapon'){const before=wallet.equipmentUnits.weapons,weapons={...before,[offer.model]:(before[offer.model]??0)+1},made=reconcileWeaponInstances(before,weapons,wallet.weaponInstances);if(!made.ok)return reject(made.reason);next.equipmentUnits={...wallet.equipmentUnits,weapons};next.weaponInstances={...made.ledger,items:made.ledger.items.map(i=>i.serial===wallet.weaponInstances.nextSerial?{...i,condition:offer.condition,...(broker.blind?{identified:false}:{})}:i)};}
 else return reject('unknown');
 return {accepted:true,price:offer.price,record:next,offer};
}
