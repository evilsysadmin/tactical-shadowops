import {nexoCanOffer,nexoItemTier,nexoTrustTier,recordNexoOutcome,nexoOutcome,nexoDeliveryDraw} from './nexoReputation.js';
import {STARTER_WEAPON} from './loadout.js';
import {NEXO_WEAPON_CATALOG} from './armoryEconomy.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {AMMO_LOTS} from './ammunitionCatalog.js';
// Fictional shop supply, independent of player inventory. Initial tuning only;
// no implicit replenishment on reload or mission start. Legacy default is
// retained for migrations; new careers use initialNexoStock.
const catalogs={weapons:NEXO_WEAPON_CATALOG.filter(w=>w.id!==STARTER_WEAPON.id),accessories:ACCESSORIES,ammo:AMMO_LOTS};
const initial={weapons:3,accessories:3,ammo:8};
export function normalizeVendorStock(value){
 const result={};
 for(const [group,items] of Object.entries(catalogs)){
  const source=value?.[group],explicit=source&&typeof source==='object'&&!Array.isArray(source);
  result[group]={};
  for(const item of items){const n=explicit?(Object.hasOwn(source,item.id)?source[item.id]:0):initial[group];
   result[group][item.id]=Number.isSafeInteger(n)&&n>=0?n:0;
  }
 }
 return result;
}
export function initialNexoStock(){return normalizeVendorStock({weapons:{sidearm:1,glock17:1},accessories:{'extended-mag':1},ammo:{'norinco-surplus':2,'service-standard':1}});}
export function vendorAccess(wallet,group,id){return nexoCanOffer(wallet?.nexoReputation,group,id);}
export function vendorQuantity(wallet,group,id){
 if(!Object.hasOwn(catalogs,group)||!catalogs[group].some(item=>item.id===id))return 0;
 return vendorAccess(wallet,group,id)?normalizeVendorStock(wallet?.vendorStock)[group][id]:0;
}
export function changeVendorStock(value,group,id,delta){
 if(!Object.hasOwn(catalogs,group)||!catalogs[group].some(item=>item.id===id)||!Number.isSafeInteger(delta))return null;
 const stock=normalizeVendorStock(value),n=stock[group][id]+delta;
 if(!Number.isSafeInteger(n)||n<0)return null;
 stock[group][id]=n;return stock;
}

 // New shipments are bounded by current trust, not wallet balance. Stock
 // already on the shelf stays in the ledger if trust falls; access is gated
 // separately. An ordinary extraction may yield no shipment at all.
export function settleNexoSupply(wallet,run,report){
 const before=nexoTrustTier(wallet.nexoReputation),nexoReputation=recordNexoOutcome(wallet.nexoReputation,report);
 const tier=nexoTrustTier(nexoReputation),vendorStock=normalizeVendorStock(wallet.vendorStock),gadgetStock={...wallet.gadgetStock};
 if(report.success!==true)return {nexoReputation,vendorStock,gadgetStock};
 const candidates=[];
 for(const [group,items] of Object.entries(catalogs))for(const item of items){
  const minimum=nexoItemTier(group,item.id),cap=group==='ammo'?2+2*tier:1+Math.floor(tier/1.5);
  if(minimum<=tier&&vendorStock[group][item.id]<cap)candidates.push({group,id:item.id,minimum});
 }
 if(Number.isSafeInteger(gadgetStock.vendorJammers)&&gadgetStock.vendorJammers<1+tier)candidates.push({group:'gadgets',id:'jammer',minimum:0});
 const promotion=tier>before;
 const outcome=nexoOutcome(report);
 const deliveries=(promotion||nexoDeliveryDraw(run,0)<(outcome===3?.85:outcome===2?.65:.3)?1:0)+(outcome===3&&tier>=1&&nexoDeliveryDraw(run,1)<.35?1:0);
 for(let i=0;i<deliveries&&candidates.length;i++){
  const newlyEligible=i===0&&promotion?candidates.filter(c=>c.minimum>before):[];
  const pool=newlyEligible.length?newlyEligible:candidates;
  const item=pool[Math.floor(nexoDeliveryDraw(run,2+i)*pool.length)];
  if(item.group==='gadgets')gadgetStock.vendorJammers++;else vendorStock[item.group][item.id]++;
  candidates.splice(candidates.indexOf(item),1);
 }
 return {nexoReputation,vendorStock,gadgetStock};
}
