import {nexoCanOffer,nexoItemTier,nexoTrustTier,recordNexoOutcome,nexoDeliveryDraw} from './nexoReputation.js';
import {STARTER_WEAPON,weaponDefinition} from './loadout.js';
import {NEXO_WEAPON_CATALOG,weaponPrice} from './armoryEconomy.js';
import {ACCESSORIES} from './accessoryCatalog.js';
import {AMMO_LOTS,LEGACY_AMMO_LOTS,ammoLotId,ammoLotProfile} from './ammunitionCatalog.js';
// Fictional shop supply, independent of player inventory. It changes only
// when an operation settles (rotateNexoShelf). Legacy default is retained
// for migrations; new careers use initialNexoStock.
const catalogs={weapons:NEXO_WEAPON_CATALOG.filter(w=>w.id!==STARTER_WEAPON.id),accessories:ACCESSORIES,ammo:AMMO_LOTS};
const initial={weapons:3,accessories:3,ammo:8};
export function normalizeVendorStock(value){
 const result={};
 for(const [group,items] of Object.entries(catalogs)){
  let source=value?.[group];const explicit=source&&typeof source==='object'&&!Array.isArray(source);
  // Caliber-less lots from older saves stay on the shelf as boxes of 9 mm.
  if(explicit&&group==='ammo'&&Object.keys(LEGACY_AMMO_LOTS).some(id=>Object.hasOwn(source,id))){
   source={...source};
   for(const [legacy,quality] of Object.entries(LEGACY_AMMO_LOTS))if(Object.hasOwn(source,legacy)){const id=ammoLotId('9 × 19 mm',quality),n=source[legacy];if(Number.isSafeInteger(n)&&n>0)source[id]=(Number.isSafeInteger(source[id])?source[id]:0)+n;}
  }
  result[group]={};
  for(const item of items){const n=explicit?(Object.hasOwn(source,item.id)?source[item.id]:0):initial[group];
   result[group][item.id]=Number.isSafeInteger(n)&&n>=0?n:0;
  }
 }
 return result;
}
// A new crew is nobody to Joaquim: one old Makarov, a magazine and junk rounds for the crew's
// Ravens and for the .32 iron it will pick up on the street.
export function initialNexoStock(){return normalizeVendorStock({weapons:{makarov:1},accessories:{'extended-mag':1},ammo:{[ammoLotId(STARTER_WEAPON.caliber,'surplus')]:2,[ammoLotId('.32 ACP','surplus')]:1,[ammoLotId('9 × 18 mm','surplus')]:1}});}
// Calibers the crew can actually fire: Joaquim stocks rounds people will buy.
export function ownedCalibers(wallet){
 return [...new Set(Object.entries(wallet?.equipmentUnits?.weapons??{}).filter(([,n])=>Number.isSafeInteger(n)&&n>0).map(([id])=>weaponDefinition(id)?.caliber).filter(Boolean))];
}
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

 // Joaquim's shelf is never the same twice: after every operation, won or
 // lost, the previous stock is gone (sold elsewhere) and a new random shelf
 // arrives, sized and filtered by current trust. Top-tier kit is rare even
 // for top clients. Deterministic per committed run: reopening Joaquim or
 // retrying a failed write never redraws.
export const NEXO_SHELF=Object.freeze({
 weapons:Object.freeze([[0,1],[1,2],[1,2],[2,3]]),
 accessories:Object.freeze([[0,1],[1,1],[1,2],[1,2]]),
 ammo:Object.freeze([[1,2],[1,2],[2,3],[2,3]])
});
// Joaquim deals in third-rate goods. Something decent turns up now and then; for
// more than that a crew needs better contacts (brokers.js).
const NEXO_TIER_WEIGHT=Object.freeze([1,.7,.2,.07]);
// What a used gun costs next to a new one. Deliberately above anything a buyer
// pays, so buying worn, repairing and reselling never becomes a business.
export const usedPriceShare=condition=>.5+condition*.005;
// Seventies and eighties iron, with the miles to show for it. Anything newer
// comes from somebody else.
const TOO_MODERN=new Set(['service','usp','mp7','p90']);
// Each model on today's counter has one state and a price to match it.
export function nexoUsedUnit(wallet,id){
 const index=NEXO_WEAPON_CATALOG.findIndex(w=>w.id===id);if(index<0)return null;
 const settled=Number.isSafeInteger(wallet?.settled)&&wallet.settled>=0?wallet.settled:0,condition=36+Math.floor(nexoDeliveryDraw(settled+1,900+index)*33);
 return {condition,price:Math.ceil(weaponPrice(id)*usedPriceShare(condition))};
}
const span=([min,max],draw)=>min+Math.floor(draw*(max-min+1));
function drawShelf(tier,run,salt,calibers=[]){
 const shelf={};let k=0;
 const draw=()=>nexoDeliveryDraw(run,salt*64+k++);
 for(const [group,items] of Object.entries(catalogs)){
  shelf[group]={};
  // Items one tier below the current one are common; the top tier is reserved: half weight.
  // Rounds come in the calibers the crew fires or the guns on today's shelf;
  // an odd caliber turns up only now and then.
  const relevant=new Set([...calibers,...Object.keys(shelf.weapons??{}).map(id=>weaponDefinition(id)?.caliber)]);
  const relevance=item=>group!=='ammo'||relevant.has(ammoLotProfile(item.id).caliber)?1:.05;
  const pool=items.filter(item=>nexoItemTier(group,item.id)<=tier&&!TOO_MODERN.has(item.id)).map(item=>({id:item.id,weight:NEXO_TIER_WEIGHT[group==='ammo'?0:nexoItemTier(group,item.id)]*relevance(item)*(group==='ammo'&&nexoItemTier(group,item.id)===3?.5:1)}));
  for(let n=span(NEXO_SHELF[group][tier],draw());n>0&&pool.length;n--){
   let pick=draw()*pool.reduce((a,b)=>a+b.weight,0),index=0;
   while(index<pool.length-1&&(pick-=pool[index].weight)>=0)index++;
   const [item]=pool.splice(index,1);
   shelf[group][item.id]=group==='ammo'?1+Math.floor(draw()*(1+tier)):1;
  }
 }
 return normalizeVendorStock(shelf);
}
export function rotateNexoShelf(previous,tier,run,calibers=[]){
 const before=JSON.stringify(normalizeVendorStock(previous));
 for(let salt=0;salt<8;salt++){const shelf=drawShelf(tier,run,salt,calibers);if(JSON.stringify(shelf)!==before)return shelf;}
 // A tiny shelf can repeat by chance: then this time Joaquim has nothing to sell.
 const empty=normalizeVendorStock({});
 return JSON.stringify(empty)!==before?empty:drawShelf(tier,run,9,calibers);
}
export function settleNexoSupply(wallet,run,report){
 const before=nexoTrustTier(wallet.nexoReputation),nexoReputation=recordNexoOutcome(wallet.nexoReputation,report);
 const tier=nexoTrustTier(nexoReputation),gadgetStock={...wallet.gadgetStock};
 const vendorStock=rotateNexoShelf(wallet.vendorStock,tier,run,ownedCalibers(wallet));
 if(report.success===true&&Number.isSafeInteger(gadgetStock.vendorJammers)&&gadgetStock.vendorJammers<1+tier&&(tier>before||nexoDeliveryDraw(run,1)<.4))gadgetStock.vendorJammers++;
 return {nexoReputation,vendorStock,gadgetStock};
}
