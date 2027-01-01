import {GLOVES} from './gloves.js';
import {MASK,normalizeMasks} from './balaclava.js';
import {magazineMarketOffers,requestedOffer} from './brokerRequests.js';
import {weaponDefinition,STARTER_WEAPON} from './loadout.js';
import {NEXO_WEAPON_CATALOG} from './armoryEconomy.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {AMMO_LOTS,AMMO_BOX_ROUNDS,ammoLotProfile} from './ammunitionCatalog.js';
import {buyAmmoLots,sellAmmoLots,normalizeAmmoStock} from './ammunitionStock.js';
import {equipmentUnitTradePlan,weaponUnitSalePlan} from './equipmentUnitTrade.js';
import {vendorQuantity} from './vendorStock.js';
import {JAMMER_MARKET,normalizeGadgetStock,tradeJammers} from './gadgetStock.js';
import {resaleItems} from './resaleShelf.js';
import {SPECIAL_EDITION,specialOfferAccessible,specialOfferPlan} from './nexoSpecialEdition.js';
import {isWeaponIdentified} from './weaponInstances.js';
// Joaquim's goods in the shape every counter of the market understands. Prices,
// stock and trust stay where they were: this only reads them.
export const JAMMER_NAME='Inhibidor electrónico';
export function nexoOffers(wallet){
 const offers=[];if(!wallet)return offers;
 const requested=requestedOffer(wallet,'nexo');if(requested)offers.push(requested);
 const mags=magazineMarketOffers(wallet,{id:'nexo',markup:1.3},Object.keys(wallet.equipmentUnits?.weapons??{}));
 for(const row of mags){const existing=offers.find(o=>!o.request&&o.kind==='magazine'&&o.model===row.model);if(existing)existing.left++;else offers.push({...row,id:'m:'+row.model,stockId:row.id});}
 if(normalizeMasks(wallet.masks).owned<MASK.most)offers.push({id:'k:mask',kind:'mask',label:MASK.name,price:MASK.price,left:MASK.stock});
 if(normalizeMasks(wallet.gloves).owned<MASK.most)offers.push({id:'k:gloves',kind:'gloves',label:GLOVES.name,price:GLOVES.price,left:GLOVES.stock});
 if(specialOfferAccessible(wallet)){
  const plan=specialOfferPlan(wallet,wallet.nexoSpecialOffer.edition.sourceRun);
  if(plan.offer)offers.push({id:'s:'+plan.offer.edition.sourceRun,kind:'weapon',model:plan.offer.model,condition:plan.offer.condition??100,label:weaponDefinition(plan.offer.model).name+' · '+SPECIAL_EDITION.name,price:plan.price,left:1,special:true});
 }
 // What he will not sell to this crew yet is not on the counter at all.
 for(const w of NEXO_WEAPON_CATALOG){
  const left=w.id===STARTER_WEAPON.id?0:vendorQuantity(wallet,'weapons',w.id);if(!left)continue;
  const plan=equipmentUnitTradePlan(wallet,'weapons',w.id,'buy');if(['reputation','unknown'].includes(plan.reason))continue;
  offers.push({id:'w:'+w.id,kind:'weapon',model:w.id,condition:plan.condition,label:w.name,price:plan.price,left});
 }
 for(const i of resaleItems(wallet,'nexo'))offers.push({id:'r:'+i.id,kind:'weapon',model:i.model,condition:i.condition,label:weaponDefinition(i.model).name,price:i.price,left:1,yours:i});
 for(const a of ACCESSORIES){
  const left=vendorQuantity(wallet,'accessories',a.id);if(!left)continue;
  const plan=equipmentUnitTradePlan(wallet,'accessories',a.id,'buy');if(plan.reason!=='reputation')offers.push({id:'a:'+a.id,kind:'accessory',item:a.id,label:a.name,price:plan.price,left});
 }
 for(const l of AMMO_LOTS){
  const left=vendorQuantity(wallet,'ammo',l.id);if(!left||buyAmmoLots(wallet,l.id).reason==='reputation')continue;
  offers.push({id:'l:'+l.id,kind:'ammo',lot:l.id,label:l.label,price:ammoLotProfile(l.id).price,left});
 }
 const jammers=normalizeGadgetStock(wallet.gadgetStock).vendorJammers;
 if(jammers)offers.push({id:'j:jammer',kind:'jammer',label:JAMMER_NAME,price:JAMMER_MARKET.price,left:jammers});
 return offers;
}
// One line per gun, and one per kind of loose goods with free units.
export function nexoSaleRows(wallet,...choices){
 if(!wallet)return [];
 const rows=[];
 for(const u of wallet.weaponInstances?.items??[]){
  if(!isWeaponIdentified(u))continue;
  const plan=weaponUnitSalePlan(wallet,u.serial,...choices);
  if(plan.ok)rows.push({kind:'weapon',serial:u.serial,model:u.model,condition:u.condition,label:weaponDefinition(u.model).name,refund:plan.refund,left:1});
 }
 for(const a of ACCESSORIES){const plan=equipmentUnitTradePlan(wallet,'accessories',a.id,'sell',...choices);if(plan.ok)rows.push({kind:'accessory',serial:'a:'+a.id,item:a.id,label:a.name,refund:plan.refund,left:plan.available});}
 const stock=normalizeAmmoStock(wallet.ammoStock);
 for(const l of AMMO_LOTS){const plan=sellAmmoLots(wallet,l.id);if(plan.accepted)rows.push({kind:'ammo',serial:'l:'+l.id,lot:l.id,label:l.label,refund:plan.refund??plan.record.balance-wallet.balance,left:Math.floor(stock[l.id]/AMMO_BOX_ROUNDS)});}
 const jammer=tradeJammers(wallet,1,true);if(jammer.accepted)rows.push({kind:'jammer',serial:'j:jammer',label:JAMMER_NAME,refund:jammer.refund,left:normalizeGadgetStock(wallet.gadgetStock).jammers});
 return rows;
}
